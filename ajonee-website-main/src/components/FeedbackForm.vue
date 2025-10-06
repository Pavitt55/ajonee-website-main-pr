<template>
  <div class="contact-page">
    <!-- Banner kept here (only one) -->
    <div class="page-banner">
      <div class="banner-inner">
        <h1>Feedback Form</h1>
        <p class="banner-sub">Get in touch — we'd love to hear from you</p>
      </div>
    </div>

    <main class="container">
      <section class="contact-grid">
        <!-- keep only the form card here (no aside) -->
        <article class="card contact-card">
          <h2 class="title">Feedback</h2>
          <p class="lead">
            We value your thoughts and suggestions — share your feedback with us
            below.
          </p>

          <form
            @submit.prevent="submitContact"
            novalidate
            class="contact-form"
            :aria-busy="submitting"
          >
            <div class="row">
              <label for="name">Name</label>
              <input
                id="name"
                type="text"
                v-model="form.name"
                placeholder="Your name (optional)"
              />
            </div>

            <div class="row">
              <label for="email">Email <span class="req">*</span></label>
              <input
                id="email"
                type="email"
                v-model="form.email"
                placeholder="you@example.com"
                required
              />
              <div v-if="errors.email" class="field-error">
                {{ errors.email }}
              </div>
            </div>

            <div class="row">
              <label for="subject">Subject</label>
              <input
                id="subject"
                type="text"
                v-model="form.subject"
                placeholder="Short subject (optional)"
              />
            </div>

            <div class="row">
              <label for="message">Message <span class="req">*</span></label>
              <textarea
                id="message"
                v-model="form.message"
                rows="6"
                placeholder="Write your message here"
                required
              ></textarea>
              <div v-if="errors.message" class="field-error">
                {{ errors.message }}
              </div>
            </div>

            <div class="actions">
              <button
                class="cs-button-solid"
                type="submit"
                :disabled="submitting"
              >
                <span v-if="!submitting">Send Message</span>
                <span v-else>Sending…</span>
              </button>

              <button
                class="btn ghost"
                type="button"
                @click="resetForm"
                :disabled="submitting"
              >
                Reset
              </button>
            </div>

            <p v-if="success" class="success">
              Thanks — your message was sent. We'll reply soon.
            </p>

            <p v-if="serverError" class="field-error" role="alert">
              {{ serverError }}
            </p>
          </form>
        </article>
      </section>
    </main>
  </div>
</template>

<script>
export default {
  name: "ContactForm",
  data() {
    return {
      // API endpoint used on submit — change if your backend path differs
      apiEndpoint: "/api/contact",

      form: {
        name: "",
        email: "",
        subject: "",
        message: "",
      },
      errors: {},
      submitting: false,
      success: false,
      serverError: "",
    };
  },
  methods: {
    validate() {
      this.errors = {};
      if (!this.form.email) {
        this.errors.email = "Email is required.";
      } else if (!/^\S+@\S+\.\S+$/.test(this.form.email)) {
        this.errors.email = "Enter a valid email address.";
      }
      if (!this.form.message || !this.form.message.trim()) {
        this.errors.message = "Please enter a message.";
      }
      return Object.keys(this.errors).length === 0;
    },

    async submitContact() {
      this.serverError = "";

      if (!this.validate()) {
        const firstErr = Object.keys(this.errors)[0];
        if (firstErr) {
          const el = document.getElementById(
            firstErr === "email" ? "email" : "message"
          );
          if (el) el.focus();
        }
        return;
      }

      this.submitting = true;
      this.success = false;

      const nameToSend =
        this.form.name && this.form.name.trim()
          ? this.form.name.trim()
          : "Anonymous";

      const payload = {
        name: nameToSend,
        email: (this.form.email || "").trim(),
        subject: this.form.subject ? this.form.subject.trim() : "",
        message: this.form.message ? this.form.message.trim() : "",
        source: "contact_form",
      };

      try {
        const res = await fetch(this.apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          this.success = true;
          this.serverError = "";
          this.resetForm();

          setTimeout(() => {
            this.success = false;
          }, 5000);
        } else {
          let errText = `Server returned ${res.status}`;
          try {
            const data = await res.json();
            if (data && typeof data === "object") {
              if (data.errors) {
                this.errors = { ...this.errors, ...data.errors };
              }
              if (data.message) errText = data.message;
              else if (data.error) errText = data.error;
            }
          } catch {
            errText = res.statusText || errText;
          }
          this.serverError = `Failed to send message: ${errText}`;
        }
      } catch (err) {
        console.error("submitContact error:", err);
        this.serverError = "Network error — please try again later.";
      } finally {
        this.submitting = false;
      }
    },

    resetForm() {
      this.form.name = "";
      this.form.email = "";
      this.form.subject = "";
      this.form.message = "";
      this.errors = {};
      this.serverError = "";
    },
  },
};
</script>

<style scoped>
/* YOUR CSS LEFT UNCHANGED — copied from your original component */
.cs-button-solid {
  font-size: 1rem;
  font-weight: 700;
  line-height: 3.5rem; /* fixed line-height like your first version */
  text-align: center;
  text-decoration: none;
  min-width: 9.375rem;
  margin: 0;
  box-sizing: border-box;
  padding: 0 3rem; /* matches the first version */
  color: #fff;
  background-color: var(--primary);
  border-radius: 1.875rem; /* pill shape */
  display: inline-block;
  position: relative;
  z-index: 1;
  cursor: pointer;
  border: none;
  overflow: hidden; /* ensure the pseudo-element stays inside */
  transition: color 0.3s;
}

.cs-button-solid:before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 0%;
  height: 100%;
  background: #1a1a1a;
  opacity: 1;
  border-radius: 1.875rem; /* match the button shape */
  z-index: -1;
  transition: width 0.3s;
}

.cs-button-solid:hover {
  color: #fff;
}

.cs-button-solid:hover:before {
  width: 100%;
}

/* Page wrapper */
.contact-page {
  min-height: 100vh;
  background: #f6f8fb;
  color: #1f2933;
  overflow-x: hidden;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue",
    Arial;
}

/* Banner */
.page-banner {
  width: 100vw;
  position: relative;
  left: 50%;
  margin-left: -50vw; /* center edge-to-edge */
  padding: 150px 0 28px; /* top padding to sit below header, keep bottom padding */
  background-color: var(--primary, var(--primary-fallback));
  color: #fff;
  text-align: center;
  box-sizing: border-box;
}
.banner-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 16px;
}
.page-banner h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
}
.banner-sub {
  margin-top: 8px;
  font-size: 1rem;
  opacity: 0.9;
}

.contact-grid {
  align-items: start;
  max-width: 1000px;
  margin: 0 auto;
}

.contact-card {
  width: 100%;
}

/* Cards */
.card {
  background: #fff;
  border-radius: 10px;
  padding: 18px;
  box-shadow: 0 8px 28px rgba(10, 18, 28, 0.06);
  width: 100%;
}

/* Contact form card specifics */
.contact-card .title {
  margin: 0 0 6px;
  font-size: 1.3rem;
  font-weight: 700;
}
.lead {
  margin: 6px 0 14px;
  color: #58606a;
  line-height: 1.45;
}

/* Form rows */
.contact-form .row {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}
.contact-form label {
  font-weight: 600;
  margin-bottom: 6px;
  color: #222;
}
.contact-form input[type="text"],
.contact-form input[type="email"],
.contact-form textarea {
  border: 1px solid #e6e9ec;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 0.98rem;
  outline: none;
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
}
.contact-form input:focus,
.contact-form textarea:focus {
  border-color: #1976d2;
  box-shadow: 0 0 0 4px rgba(25, 118, 210, 0.06);
}

/* required marker */
.req {
  color: #b00020;
  margin-left: 4px;
}

/* error / success text */
.field-error {
  margin-top: 6px;
  color: #b00020;
  font-size: 0.94rem;
}
.success {
  margin-top: 12px;
  color: #0b8043;
  font-weight: 600;
}

/* actions */
.actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
  align-items: center;
}
.btn {
  cursor: pointer;
  border-radius: 8px;
  padding: 10px 14px;
  font-weight: 600;
  border: none;
}
.btn.primary {
  background: #1976d2;
  color: white;
}
.btn.ghost {
  background: transparent;
  color: #333;
  border: 1px solid #e4e8ec;
}

/* Responsive */
@media (max-width: 880px) {
  .contact-grid {
    grid-template-columns: 1fr;
  }
  .contact-card {
    order: 1;
  }
  .page-banner {
    padding: 20px 0;
  }
}
</style>
