import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import ConfirmModal from '../Components/Common/ConfirmModal';

const ConfirmContext = createContext(null);

let globalConfirmHandler = null;

/**
 * Imperative confirmation dialog helper callable anywhere inside the app.
 * Accepts either a string message or an options object:
 * { title, message, confirmText, cancelText, variant: 'danger' | 'warning' | 'primary' }
 */
export function confirmDialog(optionsOrMessage) {
  const opts =
    typeof optionsOrMessage === 'string'
      ? {
          title: 'تأكيد الحذف / الإجراء',
          message: optionsOrMessage,
          confirmText: 'تأكيد',
          cancelText: 'إلغاء',
          variant: /حذف|إلغاء|إزالة|مسح|تعطيل|إغلاق|delete|remove/i.test(optionsOrMessage)
            ? 'danger'
            : 'primary',
        }
      : optionsOrMessage || {};

  if (typeof globalConfirmHandler === 'function') {
    return globalConfirmHandler(opts);
  }

  return Promise.resolve(window.confirm(opts.message || 'هل أنت متأكد؟'));
}

export function ConfirmProvider({ children }) {
  const [state, setState] = useState({ open: false });
  const resolverRef = useRef(null);

  const openConfirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setState({
        open: true,
        title: options.title || (options.variant === 'danger' ? 'تأكيد الحذف' : 'تأكيد الإجراء'),
        message: options.message || 'هل أنت متأكد من المتابعة؟',
        confirmText: options.confirmText || (options.variant === 'danger' ? 'نعم، احذف' : 'تأكيد'),
        cancelText: options.cancelText || 'إلغاء',
        variant: options.variant || 'danger',
      });
    });
  }, []);

  useEffect(() => {
    globalConfirmHandler = openConfirm;
    return () => {
      if (globalConfirmHandler === openConfirm) {
        globalConfirmHandler = null;
      }
    };
  }, [openConfirm]);

  const handleClose = (result) => {
    setState((prev) => ({ ...prev, open: false }));
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  };

  return (
    <ConfirmContext.Provider value={openConfirm}>
      {children}
      <ConfirmModal
        open={state.open}
        title={state.title}
        message={state.message}
        confirmText={state.confirmText}
        cancelText={state.cancelText}
        variant={state.variant}
        onConfirm={() => handleClose(true)}
        onCancel={() => handleClose(false)}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  return ctx || confirmDialog;
}
