            const controller = new AbortController();
            const timer = window.setTimeout(() => controller.abort(), 30000);
            try {
                const res = await fetch(url.toString(), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        _replyto: email,
                        message,
                        _subject: fd.get('_subject') || 'New scroll from the portfolio',
                        _template: fd.get('_template') || 'table',
                        _captcha: fd.get('_captcha') || 'false'
                    }),
                    signal: controller.signal
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && String(data.success) === 'true') {
                    form.reset();
                    setStatus('success', 'Scroll dispatched! Thanks for reaching out — I will reply soon.');
                } else {
                    const reason = typeof data.message === 'string' && data.message.trim()
                        ? ` (${data.message.trim()})`
                        : '';
                    setStatus('error', `Scroll could not be delivered${reason}. You can copy my email below instead.`);
                }
            } catch (err) {
                if (err.name === 'AbortError') {
                    setStatus('sending', 'Relay slow — switching to direct scroll dispatch…');
                    HTMLFormElement.prototype.submit.call(form);
                    return;
                }
                const isTimeout = err && err.name === 'AbortError';
                setStatus('error', isTimeout
                    ? 'Request timed out. Please try again or copy my email below.'
                    : 'Network problem: your scroll was not sent. Please try again or copy my email below.');
            } finally {
                window.clearTimeout(timer);
                if (submitBtn) submitBtn.disabled = false;
            }