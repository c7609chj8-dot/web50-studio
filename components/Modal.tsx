"use client";

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

type Props = { children: ReactNode; labelledBy: string; describedBy?: string; className?: string; id?: string; onClose: () => void; dialogRef?: RefObject<HTMLDialogElement | null> };
export function Modal({ children, labelledBy, describedBy, className = "project-dialog", onClose, dialogRef, id }: Props) {
  const ownRef = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? ownRef;
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    element.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
    function trap(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const controls = Array.from(element!.querySelectorAll<HTMLElement>('a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])'))
        .filter(control => !control.matches(":disabled") && control.tabIndex >= 0 && control.getClientRects().length > 0 && !control.closest("[inert]"));
      if (!controls.length) { event.preventDefault(); element!.focus(); return; }
      const first = controls[0]; const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !element!.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !element!.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    }
    element.addEventListener("keydown", trap);
    return () => {
      element.removeEventListener("keydown", trap); element.close(); document.body.style.overflow = overflow;
      queueMicrotask(() => {
        if (document.querySelector("dialog[open]")) return;
        if (opener?.isConnected && opener.getClientRects().length) opener.focus();
        else document.querySelector<HTMLElement>("main h1")?.focus();
      });
    };
  }, [ref]);
  return <dialog ref={ref} id={id} className={className} tabIndex={-1} aria-modal="true" aria-labelledby={labelledBy} aria-describedby={describedBy} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }}>{children}</dialog>;
}
