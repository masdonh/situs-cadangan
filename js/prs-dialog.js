/**
 * ============================================================
 * PRS Dialog — Modern Confirm / Alert / Toast
 * ============================================================
 * Drop-in replacement for native confirm(), alert(), prompt().
 * Uses SweetAlert2 (already loaded globally in app.blade.php).
 *
 * Usage:
 *   prsConfirm('Yakin hapus?', () => { deleteItem(); });
 *   prsAlert('Berhasil disimpan', 'success');
 *   prsAlert('Gagal: server error', 'danger');
 *   prsToast('Item ditambahkan', 'success');
 * ============================================================
 */

// =====================================================
// CONFIRM DIALOG (replacement for confirm())
// =====================================================
function prsConfirm(message, onConfirm, options = {}) {
    const type = options.type || 'warning';
    const title = options.title || 'Konfirmasi';
    const confirmText = options.confirmText || 'Ya, Lanjutkan';
    const cancelText = options.cancelText || 'Batal';

    Swal.fire({
        icon: type === 'danger' ? 'error' : type,
        title: title,
        text: message,
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
        confirmButtonColor: type === 'danger' ? '#dc3545' : '#1565c0',
        cancelButtonColor: '#94a3b8',
        reverseButtons: true,
        customClass: {
            popup: 'border-0 shadow-lg',
            confirmButton: 'px-4',
            cancelButton: 'px-4',
        },
    }).then(function(result) {
        if (result.isConfirmed && typeof onConfirm === 'function') {
            onConfirm();
        }
    });
}

// =====================================================
// ALERT DIALOG (replacement for alert())
// =====================================================
function prsAlert(message, type, options) {
    // Handle legacy single-argument calls: prsAlert('some message')
    if (type === undefined) type = 'info';
    if (typeof type === 'object') { options = type; type = 'info'; }
    options = options || {};

    const titles = {
        success: 'Berhasil',
        danger: 'Error',
        error: 'Error',
        warning: 'Peringatan',
        info: 'Informasi',
    };

    Swal.fire({
        icon: type === 'danger' ? 'error' : (type || 'info'),
        title: options.title || titles[type] || 'Informasi',
        text: message,
        confirmButtonText: options.btnText || 'OK',
        confirmButtonColor: '#1565c0',
        customClass: {
            popup: 'border-0 shadow-lg',
        },
    }).then(function() {
        if (typeof options.onClose === 'function') options.onClose();
    });
}

// =====================================================
// GLOBAL FORM CONFIRM (for .prs-confirm-form class)
// =====================================================
// Any <form class="prs-confirm-form" data-confirm-msg="...">
// will intercept submit and show prsConfirm first.
document.addEventListener('DOMContentLoaded', function() {
    document.addEventListener('submit', function(e) {
        var form = e.target.closest('.prs-confirm-form');
        if (!form) return;
        if (form.dataset.prsConfirmed === 'yes') {
            form.dataset.prsConfirmed = '';
            return; // allow submission
        }
        e.preventDefault();
        var msg = form.dataset.confirmMsg || 'Yakin melanjutkan aksi ini?';
        prsConfirm(msg, function() {
            form.dataset.prsConfirmed = 'yes';
            form.requestSubmit ? form.requestSubmit() : form.submit();
        }, {type: 'warning', confirmText: 'Ya, Lanjutkan'});
    });
});

// =====================================================
// TOAST NOTIFICATION (lightweight, auto-dismiss)
// =====================================================
function prsToast(message, type, duration) {
    type = type || 'success';
    duration = duration || 3000;

    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: duration,
        timerProgressBar: true,
        customClass: { popup: 'shadow-lg' },
        didOpen: function(toast) {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
    });

    Toast.fire({
        icon: type === 'danger' ? 'error' : type,
        title: message,
    });
}
