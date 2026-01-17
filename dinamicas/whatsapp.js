// JavaScript para el botón de WhatsApp
document.addEventListener('DOMContentLoaded', function() {
    const whatsappBtn = document.getElementById('whatsappBtn');
    const whatsappOptions = document.getElementById('whatsappOptions');
    const whatsappClose = document.getElementById('whatsappClose');

    function toggleWhatsAppOptions() {
        whatsappOptions.classList.toggle('active');
    }

    function closeWhatsAppOptions() {
        whatsappOptions.classList.remove('active');
    }

    // Event listeners
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', toggleWhatsAppOptions);
    }

    if (whatsappClose) {
        whatsappClose.addEventListener('click', closeWhatsAppOptions);
    }

    // Cerrar el menú al hacer clic fuera de él
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.whatsapp-floating')) {
            closeWhatsAppOptions();
        }
    });

    // Cerrar con la tecla Escape
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeWhatsAppOptions();
        }
    });
});