import { WarningCircle } from "@phosphor-icons/react";
import { useEffect, useId, useRef } from "react";
import type { I18nDictionary } from "../i18n/types";

export interface GiveUpDialogProps {
  isOpen: boolean;
  dict: I18nDictionary;
  onConfirm: () => void;
  onCancel: () => void;
}

export function GiveUpDialog({
  isOpen,
  dict,
  onConfirm,
  onCancel,
}: GiveUpDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const descId = useId();

  // Open/close native <dialog> modal via showModal() so browser handles top layer, inert backdrop, Esc & focus return
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen) {
      if (!dialog.open) {
        dialog.returnValue = "";
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Handle native close event (Esc, backdrop light-dismiss, or form method="dialog")
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const handleClose = () => {
      const value = dialog.returnValue;
      dialog.returnValue = "";
      if (value === "confirm") {
        onConfirm();
      } else {
        onCancel();
      }
    };

    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [onConfirm, onCancel]);

  // Fallback for browsers lacking <dialog closedby="any"> light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) {
      return;
    }

    let pressedOutside = false;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close("cancel");
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      id="giveup-dialog"
      className="nikke-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <form method="dialog" className="p-6">
        <div className="mb-3 flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
            <WarningCircle size={22} weight="bold" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 id={titleId} className="text-lg font-bold text-slate-900">
              {dict.giveUpDialog.title}
            </h1>
            <p
              id={descId}
              className="mt-1.5 text-sm leading-relaxed text-slate-600 wrap-anywhere"
            >
              {dict.giveUpDialog.description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="submit"
            value="cancel"
            autoFocus
            className="min-h-11 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            {dict.giveUpDialog.cancelBtn}
          </button>
          <button
            type="submit"
            value="confirm"
            className="min-h-11 cursor-pointer rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B]"
          >
            {dict.giveUpDialog.confirmBtn}
          </button>
        </div>
      </form>
    </dialog>
  );
}
