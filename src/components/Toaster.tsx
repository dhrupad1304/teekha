import { useToast } from "../store/toast";
import { Icon } from "./Icon";
import s from "./Toaster.module.css";

export function Toaster() {
  const { toasts, dismiss } = useToast();
  return (
    <div className={s.region} role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div key={t.id} className={s.toast} data-tone={t.tone ?? "default"}>
          {t.tone === "success" && <Icon name="check" size={18} />}
          {t.tone === "error" && <Icon name="alert" size={18} />}
          <p className={s.msg}>{t.message}</p>
          {t.action && (
            <button
              type="button"
              className={s.action}
              onClick={() => {
                t.action!.run();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" className={s.x} onClick={() => dismiss(t.id)} aria-label="Dismiss notification">
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
