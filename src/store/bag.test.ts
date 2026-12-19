import { beforeEach, describe, expect, it } from "vitest";
import { MAX_QTY, useBag } from "./bag";

const bag = () => useBag.getState();
const summary = () => bag().lines.map((l) => `${l.productId}/${l.variantId}×${l.qty}`);

describe("bag store", () => {
  beforeEach(() => useBag.setState({ lines: [], couponCode: null, wishlist: [] }));

  it("merges repeat adds of the same size and caps quantity", () => {
    bag().add("smoked-salt", "100", 3);
    bag().add("smoked-salt", "100", 9);
    expect(summary()).toEqual([`smoked-salt/100×${MAX_QTY}`]);
  });

  it("keeps different sizes as separate lines", () => {
    bag().add("smoked-salt", "100");
    bag().add("smoked-salt", "200");
    expect(summary()).toEqual(["smoked-salt/100×1", "smoked-salt/200×1"]);
  });

  it("keeps the line id when the size changes", () => {
    bag().add("smoked-salt", "100", 2);
    const id = bag().lines[0]!.id;
    bag().changeVariant("smoked-salt", "100", "200");
    expect(bag().lines[0]).toMatchObject({ id, variantId: "200", qty: 2 });
  });

  it("merges into an existing line when switching to a size already in the bag", () => {
    bag().add("smoked-salt", "100", 2);
    bag().add("smoked-salt", "200", 3);
    bag().changeVariant("smoked-salt", "100", "200");
    expect(summary()).toEqual(["smoked-salt/200×5"]);
  });

  it("restores a removed line in its original position (undo)", () => {
    bag().add("smoked-salt", "100");
    bag().add("gongura", "250");
    bag().add("reaper-flakes", "25");
    const removed = bag().remove("gongura", "250")!;
    expect(summary()).toHaveLength(2);
    bag().restore(removed);
    expect(summary()).toEqual(["smoked-salt/100×1", "gongura/250×1", "reaper-flakes/25×1"]);
  });

  it("moves a line to the wishlist", () => {
    bag().add("gongura", "250");
    bag().moveToWishlist("gongura", "250");
    expect(bag().lines).toHaveLength(0);
    expect(bag().wishlist).toEqual(["gongura"]);
  });

  it("clear() empties the bag and coupon but keeps the wishlist", () => {
    bag().add("gongura", "250");
    bag().applyCoupon("heat15");
    bag().toggleWishlist("smoked-salt");
    bag().clear();
    expect(bag()).toMatchObject({ lines: [], couponCode: null, wishlist: ["smoked-salt"] });
  });
});
