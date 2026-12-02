import Swal from "sweetalert2";

const GREEN = "#16a34a";
const RED = "#dc2626";
const GRAY = "#6b7280";

export async function confirmDialog(opts: {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}) {
  const res = await Swal.fire({
    icon: opts.danger ? "warning" : "question",
    title: opts.title,
    text: opts.text,
    showCancelButton: true,
    confirmButtonText: opts.confirmText ?? "Yes, continue",
    cancelButtonText: opts.cancelText ?? "Cancel",
    confirmButtonColor: opts.danger ? RED : GREEN,
    cancelButtonColor: GRAY,
    reverseButtons: true,
    focusCancel: opts.danger,
  });
  return res.isConfirmed;
}

export function showLoading(title = "Please wait...") {
  Swal.fire({
    title,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  });
}

// Auto-close hoy jawa success popup
export function showSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    timer: 1600,
    timerProgressBar: true,
    showConfirmButton: false,
    iconColor: GREEN,
  });
}

export async function successChoice(opts: {
  title: string;
  text?: string;
  confirmText: string;
  cancelText: string;
}) {
  const res = await Swal.fire({
    icon: "success",
    iconColor: GREEN,
    title: opts.title,
    text: opts.text,
    showCancelButton: true,
    confirmButtonText: opts.confirmText,
    cancelButtonText: opts.cancelText,
    confirmButtonColor: GREEN,
    cancelButtonColor: GRAY,
    reverseButtons: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
  });
  return res.isConfirmed;
}

export function showError(text: string, title = "Something went wrong") {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonColor: GREEN,
  });
}

export async function promptReason(opts: {
  title: string;
  text?: string;
  placeholder?: string;
  confirmText?: string;
}): Promise<string | null> {
  const res = await Swal.fire({
    icon: "warning",
    title: opts.title,
    text: opts.text,
    input: "textarea",
    inputPlaceholder: opts.placeholder,
    inputAttributes: { maxlength: "300" },
    showCancelButton: true,
    confirmButtonText: opts.confirmText ?? "Confirm",
    cancelButtonText: "Cancel",
    confirmButtonColor: RED,
    cancelButtonColor: GRAY,
    reverseButtons: true,
  });
  return res.isConfirmed ? String(res.value ?? "") : null;
}