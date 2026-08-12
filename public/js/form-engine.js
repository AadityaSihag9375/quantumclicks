/* ==========================================================================
   Quantumclicks form engine
   Renders one section per screen from a schema object, keeps answers in
   memory (mirrored to localStorage as a draft), shows a review step, then
   POSTs the whole answer set to the API.

   Usage:  QCForm.mount(window.QC_SCHEMA_SHORT, document.getElementById('app'));
   ========================================================================== */

(function (global) {
  'use strict';

  /* ---------- helpers -------------------------------------------------- */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isEmpty(value) {
    if (value === undefined || value === null) return true;
    if (Array.isArray(value)) return value.filter(function (v) { return String(v).trim(); }).length === 0;
    return String(value).trim() === '';
  }

  function displayValue(value) {
    if (isEmpty(value)) return null;
    if (Array.isArray(value)) {
      return value.filter(function (v) { return String(v).trim(); }).join('\n');
    }
    return String(value).trim();
  }

  /* ---------- the engine ----------------------------------------------- */

  function QCForm(schema, root) {
    this.schema = schema;
    this.root = root;
    this.answers = {};
    this.step = 0;                       // 0..sections.length-1, then the review step
    this.reviewStep = schema.sections.length;
    this.submitting = false;
    this.errors = [];
    this.fieldErrors = {};
    this.hadDraft = false;
  }

  QCForm.prototype.mount = function () {
    this.loadDraft();
    this.render();
  };

  /* ---------- draft persistence ---------------------------------------- */

  QCForm.prototype.loadDraft = function () {
    try {
      var raw = global.localStorage.getItem(this.schema.storageKey);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && saved.answers && Object.keys(saved.answers).length) {
        this.answers = saved.answers;
        this.step = Math.min(saved.step || 0, this.reviewStep);
        this.hadDraft = true;
      }
    } catch (e) {
      /* A corrupt or unavailable draft should never block the form. */
    }
  };

  QCForm.prototype.saveDraft = function () {
    try {
      global.localStorage.setItem(
        this.schema.storageKey,
        JSON.stringify({ answers: this.answers, step: this.step, savedAt: Date.now() })
      );
    } catch (e) { /* private browsing, quota, etc. */ }
  };

  QCForm.prototype.clearDraft = function () {
    try { global.localStorage.removeItem(this.schema.storageKey); } catch (e) {}
  };

  /* ---------- visibility rules ----------------------------------------- */

  QCForm.prototype.isVisible = function (question) {
    if (!question.showIf) return true;
    var current = this.answers[question.showIf.field];
    if (Array.isArray(current)) return current.indexOf(question.showIf.equals) !== -1;
    return current === question.showIf.equals;
  };

  QCForm.prototype.visibleQuestions = function (section) {
    var self = this;
    return section.questions.filter(function (q) { return self.isVisible(q); });
  };

  /* ---------- rendering ------------------------------------------------- */

  QCForm.prototype.render = function () {
    if (this.step >= this.reviewStep) {
      this.root.innerHTML = this.renderReview();
    } else {
      this.root.innerHTML = this.renderSection(this.schema.sections[this.step]);
    }
    this.bind();
    global.scrollTo({ top: 0, behavior: 'smooth' });
  };

  QCForm.prototype.renderProgress = function (activeIndex) {
    var total = this.schema.sections.length;
    var bars = '';
    for (var i = 0; i < total; i++) {
      bars += '<span class="' + (i <= activeIndex ? 'on' : '') + '"></span>';
    }
    return '<div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="' +
      total + '" aria-valuenow="' + (activeIndex + 1) + '">' + bars + '</div>';
  };

  QCForm.prototype.renderDraftNotice = function () {
    if (!this.hadDraft) return '';
    return '<div class="draft-notice">' +
      '<span>We restored your saved answers on this device.</span>' +
      '<button type="button" class="btn-link" data-action="discard-draft">Start over</button>' +
      '</div>';
  };

  QCForm.prototype.renderErrors = function () {
    if (!this.errors.length) return '';
    var items = this.errors.map(function (message) {
      return '<li>' + escapeHtml(message) + '</li>';
    }).join('');
    return '<div class="form-errors" role="alert"><strong>Please check the following:</strong><ul>' +
      items + '</ul></div>';
  };

  QCForm.prototype.renderSection = function (section) {
    var self = this;
    var fields = this.visibleQuestions(section).map(function (q) {
      return self.renderField(q);
    }).join('');

    var isFirst = this.step === 0;
    var isLast = this.step === this.schema.sections.length - 1;

    var buttons = '';
    if (!isFirst) buttons += '<button type="button" class="btn ghost" data-action="back">Back</button>';
    buttons += '<button type="submit" class="btn primary' + (isFirst ? ' full' : '') + '">' +
      (isLast ? 'Review answers' : 'Continue') + '</button>';

    return '' +
      '<form class="card" novalidate>' +
        this.renderProgress(this.step) +
        (isFirst ? this.renderDraftNotice() : '') +
        this.renderErrors() +
        '<div class="section-intro">' +
          '<div class="kicker">Step ' + (this.step + 1) + ' of ' + this.schema.sections.length + '</div>' +
          '<h2>' + escapeHtml(section.title) + '</h2>' +
          (section.subtitle ? '<p class="sub">' + escapeHtml(section.subtitle) + '</p>' : '') +
        '</div>' +
        fields +
        '<div class="btn-row">' + buttons + '</div>' +
      '</form>';
  };

  QCForm.prototype.renderField = function (q) {
    var value = this.answers[q.id];
    var errorMessage = this.fieldErrors[q.id];
    var labelId = 'label-' + q.id;

    var label = '<span class="field-label" id="' + labelId + '">' +
      escapeHtml(q.label) +
      (q.required ? '<span class="req" aria-hidden="true">*</span>' : '') +
      (q.hint ? '<span class="hint">' + escapeHtml(q.hint) + '</span>' : '') +
      '</span>';

    var control;

    switch (q.type) {
      case 'textarea':
        control = '<textarea id="' + q.id + '" name="' + q.id + '"' +
          (q.tall ? ' class="tall"' : '') +
          (q.placeholder ? ' placeholder="' + escapeHtml(q.placeholder) + '"' : '') +
          '>' + escapeHtml(value || '') + '</textarea>';
        break;

      case 'radio':
      case 'checkbox':
        control = '<div class="options" role="group" aria-labelledby="' + labelId + '">' +
          q.options.map(function (option, index) {
            var selected = q.type === 'radio'
              ? value === option
              : Array.isArray(value) && value.indexOf(option) !== -1;
            var inputId = q.id + '-' + index;
            return '<label class="opt' + (selected ? ' is-selected' : '') + '" for="' + inputId + '">' +
              '<input type="' + q.type + '" id="' + inputId + '" name="' + q.id + '"' +
              ' value="' + escapeHtml(option) + '"' + (selected ? ' checked' : '') + '>' +
              '<span>' + escapeHtml(option) + '</span>' +
              '</label>';
          }).join('') +
          '</div>';
        break;

      case 'url-list':
        var values = Array.isArray(value) ? value : [];
        var inputs = '';
        for (var i = 0; i < (q.count || 3); i++) {
          inputs += '<input type="text" name="' + q.id + '" data-index="' + i + '"' +
            ' placeholder="' + escapeHtml(q.placeholder || 'https://') + '"' +
            ' value="' + escapeHtml(values[i] || '') + '">';
        }
        control = '<div class="url-list">' + inputs + '</div>';
        break;

      default: // text, email, tel
        control = '<input type="' + (q.type || 'text') + '" id="' + q.id + '" name="' + q.id + '"' +
          (q.autocomplete ? ' autocomplete="' + q.autocomplete + '"' : '') +
          (q.placeholder ? ' placeholder="' + escapeHtml(q.placeholder) + '"' : '') +
          ' value="' + escapeHtml(value || '') + '">';
    }

    return '<div class="field' + (errorMessage ? ' has-error' : '') + '" data-field="' + q.id + '">' +
      label + control +
      (errorMessage ? '<div class="field-error">' + escapeHtml(errorMessage) + '</div>' : '') +
      '</div>';
  };

  QCForm.prototype.renderReview = function () {
    var self = this;

    var sections = this.schema.sections.map(function (section, index) {
      var rows = self.visibleQuestions(section).map(function (q) {
        var shown = displayValue(self.answers[q.id]);
        return '<div class="review-row">' +
          '<span class="q">' + escapeHtml(q.label) + '</span>' +
          '<span class="a' + (shown ? '' : ' empty') + '">' +
            escapeHtml(shown || 'Not answered') +
          '</span>' +
          '</div>';
      }).join('');

      return '<div class="review-section">' +
        '<h3>' + escapeHtml(section.title) +
          '<button type="button" class="btn-link" data-action="edit" data-step="' + index + '">Edit</button>' +
        '</h3>' + rows +
        '</div>';
    }).join('');

    return '' +
      '<form class="card" novalidate>' +
        this.renderProgress(this.schema.sections.length) +
        this.renderErrors() +
        '<div class="section-intro">' +
          '<div class="kicker">Almost done</div>' +
          '<h2>Review your answers</h2>' +
          '<p class="sub">Check everything looks right, then submit. We will review your answers within one business day.</p>' +
        '</div>' +
        sections +
        '<div class="btn-row">' +
          '<button type="button" class="btn ghost" data-action="back">Back</button>' +
          '<button type="submit" class="btn primary"' + (this.submitting ? ' disabled' : '') + '>' +
            (this.submitting ? 'Sending…' : 'Submit enquiry') +
          '</button>' +
        '</div>' +
      '</form>';
  };

  /* ---------- events ---------------------------------------------------- */

  QCForm.prototype.bind = function () {
    var self = this;
    var form = this.root.querySelector('form');
    if (!form) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (self.step >= self.reviewStep) self.submit();
      else self.next();
    });

    form.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-action]');
      if (!trigger) return;
      var action = trigger.getAttribute('data-action');

      if (action === 'back') {
        self.collect();
        self.step = Math.max(0, self.step - 1);
        self.errors = [];
        self.fieldErrors = {};
        self.saveDraft();
        self.render();
      }

      if (action === 'edit') {
        self.step = parseInt(trigger.getAttribute('data-step'), 10);
        self.errors = [];
        self.render();
      }

      if (action === 'discard-draft') {
        self.clearDraft();
        self.answers = {};
        self.step = 0;
        self.hadDraft = false;
        self.render();
      }
    });

    // Keep the selected-option highlight in sync, and persist as they type.
    form.addEventListener('change', function () {
      self.collect();
      self.refreshSelectedStyles();
      self.saveDraft();
    });

    var saveTimer = null;
    form.addEventListener('input', function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        self.collect();
        self.saveDraft();
      }, 400);
    });
  };

  QCForm.prototype.refreshSelectedStyles = function () {
    this.root.querySelectorAll('.opt').forEach(function (label) {
      var input = label.querySelector('input');
      label.classList.toggle('is-selected', !!(input && input.checked));
    });
  };

  /* ---------- reading the DOM back into state --------------------------- */

  QCForm.prototype.collect = function () {
    if (this.step >= this.reviewStep) return;
    var section = this.schema.sections[this.step];
    var self = this;

    this.visibleQuestions(section).forEach(function (q) {
      if (q.type === 'checkbox') {
        var checked = self.root.querySelectorAll('input[name="' + q.id + '"]:checked');
        self.answers[q.id] = Array.prototype.map.call(checked, function (input) { return input.value; });
        return;
      }

      if (q.type === 'radio') {
        var picked = self.root.querySelector('input[name="' + q.id + '"]:checked');
        self.answers[q.id] = picked ? picked.value : '';
        return;
      }

      if (q.type === 'url-list') {
        var inputs = self.root.querySelectorAll('input[name="' + q.id + '"]');
        self.answers[q.id] = Array.prototype.map.call(inputs, function (input) {
          return input.value.trim();
        });
        return;
      }

      var field = self.root.querySelector('[name="' + q.id + '"]');
      if (field) self.answers[q.id] = field.value.trim();
    });
  };

  /* ---------- validation ------------------------------------------------ */

  QCForm.prototype.validateStep = function () {
    var section = this.schema.sections[this.step];
    var self = this;

    this.fieldErrors = {};
    this.errors = [];

    this.visibleQuestions(section).forEach(function (q) {
      var value = self.answers[q.id];

      if (q.required && isEmpty(value)) {
        self.fieldErrors[q.id] = 'This one is required.';
        self.errors.push(q.label);
        return;
      }

      if (q.type === 'email' && !isEmpty(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        self.fieldErrors[q.id] = 'That email address does not look right.';
        self.errors.push(q.label + ' — check the email address');
      }
    });

    return this.errors.length === 0;
  };

  QCForm.prototype.next = function () {
    this.collect();
    if (!this.validateStep()) {
      this.render();
      return;
    }
    this.step += 1;
    this.errors = [];
    this.fieldErrors = {};
    this.saveDraft();
    this.render();
  };

  /* ---------- submit ---------------------------------------------------- */

  QCForm.prototype.submit = function () {
    if (this.submitting) return;

    this.submitting = true;
    this.errors = [];
    this.render();

    var self = this;

    fetch(this.schema.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: this.answers })
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok || !result.body.ok) {
          throw new Error((result.body.errors || ['Something went wrong.']).join(' '));
        }
        self.clearDraft();
        global.location.href =
          'confirmation.html?ref=' + encodeURIComponent(result.body.reference) +
          '&form=' + encodeURIComponent(self.schema.id);
      })
      .catch(function (error) {
        self.submitting = false;
        self.errors = [error.message || 'We could not send your enquiry. Please try again.'];
        self.render();
      });
  };

  /* ---------- public API ------------------------------------------------ */

  global.QCForm = {
    mount: function (schema, root) {
      var instance = new QCForm(schema, root);
      instance.mount();
      return instance;
    }
  };
})(window);
