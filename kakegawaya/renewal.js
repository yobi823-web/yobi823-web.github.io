(() => {
      'use strict';
      const toggle = document.querySelector('.menu-toggle');
      const nav = document.getElementById('main-nav');
      function closeMenu() { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); toggle.textContent = 'メニュー'; }
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        nav.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '閉じる' : 'メニュー';
      });
      nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
      document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });
      const form = document.getElementById('inquiry-form');
      if (!form) return;
      const diagnosis = { frequency:'', quantity:'', area:'', inArea:false };
      const diagnosisRoot = document.getElementById('delivery-diagnosis');
      const diagnosisResult = document.getElementById('diagnosis-result');
      const diagnosisToForm = document.getElementById('diagnosis-to-form');
      const diagnosisProgress = document.getElementById('diagnosis-progress');
      const diagnosisRestart = document.getElementById('diagnosis-restart');
      const diagnosisOrder = ['frequency','quantity','area'];

      function showDiagnosisStep(key) {
        diagnosisRoot.querySelectorAll('[data-diagnosis-group]').forEach(step => {
          step.hidden = step.dataset.diagnosisGroup !== key;
        });
        diagnosisResult.hidden = true;
        diagnosisProgress.hidden = false;
        diagnosisProgress.textContent = (diagnosisOrder.indexOf(key) + 1) + ' / 3';
        diagnosisProgress.style.setProperty('--progress', ((diagnosisOrder.indexOf(key)+1)/3*100)+'%');
      }

      function showDiagnosisResult() {
        const favorableOutsideArea =
          diagnosis.area === 'その他の地域' &&
          (diagnosis.quantity === '10〜29食' || diagnosis.quantity === '30食以上') &&
          diagnosis.frequency !== '不定期';

        diagnosisRoot.querySelectorAll('[data-diagnosis-group]').forEach(step => step.hidden = true);
        diagnosisProgress.hidden = true;
        diagnosisResult.hidden = false;

        const title = diagnosisResult.querySelector('strong');
        const detail = diagnosisResult.querySelector('p');
        const answer = document.getElementById('diagnosis-answer');
        answer.replaceChildren();
        [diagnosis.frequency, diagnosis.quantity, diagnosis.area].forEach(value => {
          const chip = document.createElement('span');
          chip.textContent = value;
          answer.append(chip);
        });
        if (diagnosis.inArea || favorableOutsideArea) {
          title.textContent = '配達できる可能性があります';
          detail.textContent = '詳しい住所やご利用条件を確認できれば、配達可否をご案内できます。';
        } else {
          title.textContent = '配達条件を個別に確認します';
          detail.textContent = '配達コースや食数によって対応できる場合があります。まずはお気軽にご相談ください。';
        }
      }

      diagnosisRoot.querySelectorAll('.diagnosis-option').forEach(button => {
        button.addEventListener('click', () => {
          const group = button.closest('[data-diagnosis-group]');
          const key = group.dataset.diagnosisGroup;
          group.querySelectorAll('.diagnosis-option').forEach(item => item.setAttribute('aria-pressed','false'));
          button.setAttribute('aria-pressed','true');
          diagnosis[key] = button.dataset.value;
          if (key === 'area') diagnosis.inArea = button.dataset.inArea === 'true';

          if (key === 'frequency') showDiagnosisStep('quantity');
          else if (key === 'quantity') showDiagnosisStep('area');
          else showDiagnosisResult();
        });
      });

      diagnosisRoot.querySelectorAll('.diagnosis-back').forEach(button => {
        button.addEventListener('click', () => showDiagnosisStep(button.dataset.backTo));
      });

      diagnosisRestart.addEventListener('click', () => {
        diagnosis.frequency = '';
        diagnosis.quantity = '';
        diagnosis.area = '';
        diagnosis.inArea = false;
        diagnosisRoot.querySelectorAll('.diagnosis-option').forEach(button => button.setAttribute('aria-pressed','false'));
        showDiagnosisStep('frequency');
      });

      diagnosisToForm.addEventListener('click', () => {
        const locationInput = document.getElementById('location');
        const quantityInput = document.getElementById('quantity');
        const messageInput = document.getElementById('message');

        if (!locationInput.value.trim()) locationInput.value = diagnosis.area === 'その他の地域' ? '' : diagnosis.area;
        if (!quantityInput.value.trim()) quantityInput.value = diagnosis.quantity;

        const diagnosisSummary =
          '【簡単診断の回答】\n' +
          '利用頻度：' + diagnosis.frequency + '\n' +
          '1回あたり：' + diagnosis.quantity + '\n' +
          '地域：' + diagnosis.area;

        if (!messageInput.value.includes('【簡単診断の回答】')) {
          messageInput.value = diagnosisSummary + '\n\n詳しい住所・利用開始時期など：\n';
        }
        document.getElementById('contact').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth', block:'start'});
        setTimeout(() => {
          if (!locationInput.value.trim()) locationInput.focus();
          else messageInput.focus();
        }, 450);
      });
      const confirmation = document.getElementById('confirmation');
      const heading = document.getElementById('confirmation-heading');
      const output = document.getElementById('confirmation-data');
      const feedback = document.getElementById('copy-feedback');
      const fields = [['organization','会社名・園名'],['person','ご担当者名'],['email','メールアドレス'],['telephone','電話番号'],['location','配達先の市区町村'],['quantity','ご希望の食数'],['message','ご相談内容']];
      let summary = '';
      form.addEventListener('submit', event => {
        event.preventDefault();
        for (const element of form.querySelectorAll('input[required],textarea[required]')) {
          element.setCustomValidity(element.value.trim() ? '' : 'この項目を入力してください。');
        }
        if (!form.reportValidity()) return;
        const data = new FormData(form); output.replaceChildren();
        const lines = ['キッチンセンター掛川屋へのお問い合わせ（未送信）'];
        fields.forEach(([key,label]) => {
          const value = String(data.get(key) || '').trim() || '未記入';
          const row = document.createElement('div'); row.className = 'confirm-row';
          const term = document.createElement('dt'); term.textContent = label;
          const detail = document.createElement('dd'); detail.textContent = value;
          row.append(term,detail); output.append(row); lines.push(label + '：' + value);
        });
        summary = lines.join('\n\n'); feedback.textContent = '';
        form.hidden = true; confirmation.hidden = false; heading.focus();
      });
      form.addEventListener('input', event => { if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity(''); });
      document.getElementById('edit-inquiry').addEventListener('click', () => {
        confirmation.hidden = true; form.hidden = false; feedback.textContent = ''; document.getElementById('organization').focus();
      });
      document.getElementById('copy-inquiry').addEventListener('click', async () => {
        let copied = false;
        try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(summary); copied = true; } } catch (_) { /* file:// でも後続の方法を使用する */ }
        if (!copied) {
          const temporary = document.createElement('textarea'); temporary.value = summary; temporary.setAttribute('readonly',''); temporary.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;'; document.body.append(temporary); temporary.focus(); temporary.select();
          try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
          temporary.remove(); document.getElementById('copy-inquiry').focus();
        }
        feedback.textContent = copied ? '入力内容をコピーしました。お問い合わせは送信されていません。' : 'コピーできませんでした。上の確認内容を選択してコピーしてください。';
      });
    })();
  
