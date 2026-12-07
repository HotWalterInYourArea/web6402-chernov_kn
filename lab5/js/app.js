'use strict';

class BeaverSurvey {
    constructor({ name, frequency, favoriteSpecies, skill, comment, agree }) {
        this.name            = name;
        this.frequency       = frequency;
        this.favoriteSpecies = favoriteSpecies;
        this.skill           = skill;
        this.comment         = comment;
        this.agree           = agree;
        this.submittedAt     = new Date();
    }

    getSkillLevel() {
        if (this.skill >= 9) return 'легендарный бобр';
        if (this.skill >= 7) return 'опытный строитель';
        if (this.skill >= 4) return 'уверенный середняк';
        return 'новобранец';
    }

    toJSON() {
        return {
            name:            this.name,
            frequency:       this.frequency,
            favoriteSpecies: this.favoriteSpecies,
            skill:           this.skill,
            skillLevel:      this.getSkillLevel(),
            comment:         this.comment,
            agree:           this.agree,
            submittedAt:     this.submittedAt.toISOString()
        };
    }

    print() {
        const line = '═'.repeat(50);
        console.log('%c' + line, 'color:#8b5a2b;font-weight:bold');
        console.log('%c  РЕЗУЛЬТАТЫ ОПРОСНИКА',
                    'color:#8b5a2b;font-weight:bold;font-size:14px');
        console.log('%c' + line, 'color:#8b5a2b;font-weight:bold');
        console.table(this.toJSON());
        console.log(line);
        console.log('Объект результата:', this);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#survey-form');
    if (!form) return;

    const nameInput     = document.querySelector('#name');
    const agreeInput    = document.querySelector('#agree');
    const submitBtn     = document.querySelector('#submit-btn');
    const nameHint      = document.querySelector('#name-hint');
    const agreeHint     = document.querySelector('#agree-hint');
    const skillInput    = document.querySelector('#skill');
    const skillLabel    = document.querySelector('#skill-value');
    const formSuccess   = document.querySelector('#form-success');

    skillInput.addEventListener('input', () => {
        skillLabel.textContent = skillInput.value;
    });

    function validateName() {
        const value = nameInput.value.trim();
        if (value.length < 2) {
            nameInput.classList.add('form__input--error');
            nameInput.classList.remove('form__input--success');
            nameHint.textContent = 'Имя должно содержать минимум 2 символа.';
            nameHint.className = 'form__hint form__hint--error';
            return false;
        }
        if (value.length > 30) {
            nameInput.classList.add('form__input--error');
            nameInput.classList.remove('form__input--success');
            nameHint.textContent = 'Имя не должно быть длиннее 30 символов.';
            nameHint.className = 'form__hint form__hint--error';
            return false;
        }
        nameInput.classList.remove('form__input--error');
        nameInput.classList.add('form__input--success');
        nameHint.textContent = 'Отлично!';
        nameHint.className = 'form__hint form__hint--success';
        return true;
    }

    function validateAgree() {
        if (!agreeInput.checked) {
            agreeHint.textContent = 'Необходимо согласие на обработку данных.';
            agreeHint.className = 'form__hint form__hint--error';
            return false;
        }
        agreeHint.textContent = 'Согласие получено.';
        agreeHint.className = 'form__hint form__hint--success';
        return true;
    }

    function updateSubmitState() {
        const isValid = validateName() & validateAgree();
        submitBtn.disabled = !isValid;
    }

    nameInput.addEventListener('input', updateSubmitState);
    agreeInput.addEventListener('change', updateSubmitState);

    updateSubmitState();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        if (formSuccess) formSuccess.style.display = 'none';

        const checkedFrequency = form.querySelector('input[name="frequency"]:checked');
        const data = {
            name:            nameInput.value.trim(),
            frequency:       checkedFrequency ? checkedFrequency.value : '',
            favoriteSpecies: form.favoriteSpecies.value,
            skill:           Number(skillInput.value),
            comment:         form.comment.value.trim(),
            agree:           agreeInput.checked
        };

        if (!validateName() || !validateAgree()) return;

        const survey = new BeaverSurvey(data);
        survey.print();

        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка…';

        try {
            const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json;charset=utf-8' },
                body: JSON.stringify(survey.toJSON())
            });

            if (!response.ok) throw new Error(`Сервер вернул статус ${response.status}`);

            const result = await response.json();
            console.log('Ответ сервера:', result);


            const popup = document.getElementById('success-popup');
            const popupMessage = document.getElementById('popup-message');
            
            if (popup && popupMessage) {
                popupMessage.textContent = `Спасибо, ${survey.name} за ваше участие в опросе!`;
                popup.classList.add('popup--visible');
            }

            form.reset();
            skillLabel.textContent = '7';
            nameHint.textContent = '';
            agreeHint.textContent = '';
            nameInput.classList.remove('form__input--success', 'form__input--error');

        } catch (error) {
            console.error('Ошибка при отправке:', error);
            const popup = document.getElementById('success-popup');
            const popupMessage = document.getElementById('popup-message');
            const popupTitle = document.querySelector('.popup__title');
            
            if (popup && popupMessage && popupTitle) {
                popupTitle.textContent = 'Ошибка!';
                popupTitle.style.color = 'var(--color-danger)';
                popupMessage.textContent = `Не удалось отправить данные.`;
                popup.classList.add('popup--visible');
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Отправить ответы';
            updateSubmitState();
        }
    });

    form.addEventListener('reset', () => {
        nameHint.textContent = '';
        agreeHint.textContent = '';
        nameHint.className = 'form__hint';
        agreeHint.className = 'form__hint';
        nameInput.classList.remove('form__input--success', 'form__input--error');
        formSuccess.style.display = 'none';
        skillLabel.textContent = '7';
        updateSubmitState();
    });

    const popup = document.getElementById('success-popup');
    const popupCloseBtn = document.getElementById('popup-close');
    
    function closePopup() {
        if (popup) {
            popup.classList.remove('popup--visible');
            // Возвращаем заголовок в исходное состояние (если была ошибка)
            const popupTitle = document.querySelector('.popup__title');
            if (popupTitle) {
                popupTitle.textContent = 'Успешно отправлено!';
                popupTitle.style.color = '';
            }
        }
    }

    if (popupCloseBtn) {
        popupCloseBtn.addEventListener('click', closePopup);
    }

    // Закрытие по клику на затемненный фон
    if (popup) {
        popup.addEventListener('click', (e) => {
            if (e.target === popup) closePopup();
        });
    }

    // Закрытие по нажатию на Esc
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popup && popup.classList.contains('popup--visible')) {
            closePopup();
        }
    });
});