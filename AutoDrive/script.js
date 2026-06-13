document.addEventListener('DOMContentLoaded', function () {

    // ===== 1. Текущая дата на всех страницах =====
    function updateDate() {
        var dateEl = document.getElementById('current-date');
        if (dateEl) {
            var months = [
                'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
                'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
            ];
            var now = new Date();
            dateEl.textContent = now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear() + ' г.';
        }
    }
    updateDate();

    // ===== 2. Слайдер на главной =====
    var slideIndex = 0;
    var slideTimer;

    function showSlide(index) {
        var slides = document.querySelectorAll('.slide');
        var dots = document.querySelectorAll('.slider-dot');
        if (!slides.length) return;
        if (index >= slides.length) slideIndex = 0;
        if (index < 0) slideIndex = slides.length - 1;
        for (var i = 0; i < slides.length; i++) {
            slides[i].classList.toggle('active', i === slideIndex);
            dots[i].classList.toggle('active', i === slideIndex);
        }
    }

    function nextSlide() {
        slideIndex++;
        showSlide(slideIndex);
        resetSlideTimer();
    }

    function prevSlide() {
        slideIndex--;
        showSlide(slideIndex);
        resetSlideTimer();
    }

    function resetSlideTimer() {
        clearInterval(slideTimer);
        slideTimer = setInterval(nextSlide, 5000);
    }

    var nextBtn = document.getElementById('slider-next');
    var prevBtn = document.getElementById('slider-prev');
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    var dots = document.querySelectorAll('.slider-dot');
    for (var i = 0; i < dots.length; i++) {
        dots[i].addEventListener('click', (function (idx) {
            return function () {
                slideIndex = idx;
                showSlide(slideIndex);
                resetSlideTimer();
            };
        })(i));
    }

    if (document.querySelector('.slide')) {
        showSlide(0);
        slideTimer = setInterval(nextSlide, 5000);
    }

    // ===== 3. Модальные окна для новостей =====
    var newsCards = document.querySelectorAll('.news-card');
    var modalOverlay = document.getElementById('news-modal');
    var modalClose = document.getElementById('modal-close');

    if (newsCards.length && modalOverlay) {
        for (var j = 0; j < newsCards.length; j++) {
            newsCards[j].addEventListener('click', function () {
                var img = this.querySelector('img');
                var title = this.querySelector('.news-title');
                var date = this.querySelector('.news-date');
                var full = this.querySelector('.news-full');

                document.getElementById('modal-img').src = img ? img.src : '';
                document.getElementById('modal-img').alt = img ? img.alt : '';
                document.getElementById('modal-title').textContent = title ? title.textContent : '';
                document.getElementById('modal-date').textContent = date ? date.textContent : '';
                document.getElementById('modal-text').textContent = full ? full.textContent : '';
                modalOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        function closeModal() {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        if (modalClose) modalClose.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', function (e) {
            if (e.target === this) closeModal();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeModal();
        });
    }

    // ===== 4. Геолокация =====
    var geoBtn = document.getElementById('geo-btn');
    var geoResult = document.getElementById('geo-result');

    if (geoBtn && geoResult) {
        geoBtn.addEventListener('click', function () {
            if (!navigator.geolocation) {
                geoResult.textContent = 'Геолокация не поддерживается вашим браузером.';
                return;
            }
            geoResult.textContent = 'Определение местоположения...';
            navigator.geolocation.getCurrentPosition(
                function (position) {
                    var lat = position.coords.latitude.toFixed(6);
                    var lng = position.coords.longitude.toFixed(6);
                    geoResult.innerHTML = 'Ваши координаты: ' + lat + ', ' + lng +
                        '<br><a href="https://yandex.ru/maps/?ll=' + lng + ',' + lat + '&z=15" target="_blank">Открыть на Яндекс.Картах</a>';
                },
                function (error) {
                    var msg = 'Ошибка: ';
                    switch (error.code) {
                        case error.PERMISSION_DENIED: msg += 'доступ запрещён'; break;
                        case error.POSITION_UNAVAILABLE: msg += 'данные недоступны'; break;
                        case error.TIMEOUT: msg += 'время ожидания истекло'; break;
                        default: msg += 'неизвестная ошибка'; break;
                    }
                    geoResult.textContent = msg;
                }
            );
        });
    }

    // ===== 5. Форма кредитного калькулятора =====
    var creditForm = document.getElementById('credit-form');

    if (creditForm) {
        creditForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var formData = {
                lastName: document.getElementById('last-name').value,
                firstName: document.getElementById('first-name').value,
                middleName: document.getElementById('middle-name').value,
                phone: document.getElementById('phone').value,
                email: document.getElementById('email').value,
                passportSeries: document.getElementById('passport-series').value,
                passportNumber: document.getElementById('passport-number').value,
                passportIssuedBy: document.getElementById('passport-issued').value,
                passportDate: document.getElementById('passport-date').value,
                amount: parseFloat(document.getElementById('credit-amount').value) || 0,
                downPayment: parseFloat(document.getElementById('down-payment').value) || 0,
                term: parseInt(document.getElementById('credit-term').value) || 12,
                purpose: document.getElementById('credit-purpose').value,
                agree: document.getElementById('agree').checked
            };

            if (!formData.agree) {
                alert('Необходимо согласие на обработку данных');
                return;
            }

            var loanAmount = formData.amount - formData.downPayment;
            var monthlyRate = 0.015;
            var months = formData.term;
            var payment = loanAmount > 0
                ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
                : 0;
            var totalPayment = payment * months;
            var overpayment = totalPayment - loanAmount;

            document.getElementById('res-loan-amount').textContent = loanAmount.toLocaleString('ru-RU') + ' руб.';
            document.getElementById('res-monthly').textContent = Math.round(payment).toLocaleString('ru-RU') + ' руб.';
            document.getElementById('res-term').textContent = months + ' мес.';
            document.getElementById('res-rate').textContent = (monthlyRate * 12 * 100).toFixed(1) + '%';
            document.getElementById('res-total').textContent = Math.round(totalPayment).toLocaleString('ru-RU') + ' руб.';
            document.getElementById('res-overpayment').textContent = Math.round(overpayment).toLocaleString('ru-RU') + ' руб.';

            document.getElementById('credit-result').classList.add('active');

            // Сохранение в localStorage
            var history = JSON.parse(localStorage.getItem('autoCreditHistory') || '[]');
            var record = {
                date: new Date().toLocaleDateString('ru-RU'),
                name: formData.lastName + ' ' + formData.firstName + ' ' + formData.middleName,
                amount: loanAmount,
                term: months,
                payment: Math.round(payment),
                purpose: formData.purpose
            };
            history.unshift(record);
            if (history.length > 10) history = history.slice(0, 10);
            localStorage.setItem('autoCreditHistory', JSON.stringify(history));

            renderCreditHistory();
        });

        function renderCreditHistory() {
            var historyContainer = document.getElementById('credit-history-list');
            if (!historyContainer) return;
            var history = JSON.parse(localStorage.getItem('autoCreditHistory') || '[]');
            historyContainer.innerHTML = '';
            if (history.length === 0) {
                var emptyDiv = document.createElement('div');
                emptyDiv.className = 'credit-history-item';
                emptyDiv.textContent = 'История пуста';
                historyContainer.appendChild(emptyDiv);
                return;
            }
            for (var i = 0; i < history.length; i++) {
                var item = history[i];
                var div = document.createElement('div');
                div.className = 'credit-history-item';
                div.textContent = item.date + ' — ' + item.name + ' | ' +
                    item.amount.toLocaleString('ru-RU') + ' руб. на ' + item.term + ' мес. (' +
                    item.purpose + ') — ' + item.payment.toLocaleString('ru-RU') + ' руб./мес.';
                historyContainer.appendChild(div);
            }
        }

        renderCreditHistory();
    }
});
