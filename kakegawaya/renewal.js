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
  
