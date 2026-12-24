(() => {
  'use strict'

  const dialogs = new Map(Array.from(document.querySelectorAll('dialog[data-dialog]'),
    dialog => [dialog.dataset.dialog, dialog]))
  const contact = dialogs.get('contact')
  const form = contact.querySelector('form')
  const draft = contact.querySelector('[data-draft]')
  const draftText = draft.querySelector('textarea')
  const notice = contact.querySelector('[role="status"]')
  let activeDialog = null
  let opener = null

  function clearDraft() {
    draft.hidden = true
    draftText.value = ''
    notice.textContent = ''
  }

  function closeDialog() {
    if (!activeDialog) return
    if (activeDialog === contact) {
      form.reset()
      clearDraft()
    }
    activeDialog.close()
    activeDialog = null
    opener?.focus({ preventScroll: true })
    opener = null
  }

  function openDialog(name, trigger) {
    const next = dialogs.get(name)
    if (!next || next === activeDialog) return
    if (activeDialog) activeDialog.close()
    else opener = trigger
    activeDialog = next
    next.scrollTop = 0
    next.showModal()
    next.querySelector('h2').focus()
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return
    const trigger = event.target.closest('button[data-panel]')
    if (trigger) openDialog(trigger.dataset.panel, trigger)
    if (event.target.closest('button[data-close]')) closeDialog()
  })

  for (const dialog of dialogs.values()) {
    dialog.addEventListener('cancel', event => {
      event.preventDefault()
      closeDialog()
    })
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return
      const { left, right, top, bottom } = dialog.getBoundingClientRect()
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) closeDialog()
    })
  }

  form.addEventListener('input', clearDraft)
  form.addEventListener('submit', event => {
    event.preventDefault()
    const values = new FormData(form)
    draftText.value = `お名前：${values.get('name')}\nメールアドレス：${values.get('email')}\n\nご相談内容：\n${values.get('message')}`
    draft.hidden = false
    notice.textContent = '下書きを作成しました。まだ送信されていません。'
  })

  draft.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value)
      if (activeDialog === contact && !draft.hidden) notice.textContent = '下書きをコピーしました。'
    } catch {
      if (activeDialog !== contact || draft.hidden) return
      draftText.select()
      notice.textContent = '自動でコピーできませんでした。選択されたテキストを手動でコピーしてください。'
    }
  })

  function showImageFallback(image) {
    const fallback = document.createElement('span')
    fallback.className = 'absolute inset-0 grid place-items-center bg-paper p-3 text-center text-sm text-ink'
    fallback.textContent = image.dataset.fallback
    image.replaceWith(fallback)
  }

  for (const image of document.querySelectorAll('img[data-fallback]')) {
    if (image.complete && !image.naturalWidth) showImageFallback(image)
    else image.addEventListener('error', () => showImageFallback(image), { once: true })
  }
})()
