
(() => {
  const $ = id => document.getElementById(id);

  const lessons = [
    ["Introduction to HTML", "Beginner", "Understand HTML and the structure of a web page.", "HTML stands for HyperText Markup Language. It describes the structure and meaning of content displayed in a browser. HTML uses elements represented by tags.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>My First Page</title></head>\n<body><h1>Hello Students!</h1><p>Welcome to HTML.</p></body>\n</html>", "Create a web page with your name as the main heading and a paragraph introducing yourself."],
    ["HTML Document Structure", "Beginner", "Identify DOCTYPE, html, head, title and body.", "DOCTYPE tells the browser to use modern HTML. The head contains metadata and the title. The body contains visible page content.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><meta charset=\"UTF-8\"><title>Student Page</title></head>\n<body><h1>My College</h1><p>Learning web technologies.</p></body>\n</html>", "Create a valid document with a page title, character encoding and visible heading."],
    ["Headings, Paragraphs and Formatting", "Beginner", "Format text using appropriate HTML elements.", "HTML provides six heading levels, from h1 to h6. Paragraphs use p. Strong and em communicate importance and emphasis.", "<h1>Web Technologies</h1>\n<h2>Introduction</h2>\n<p>HTML structures web content.</p>\n<p><strong>Important:</strong> Practise daily.</p>", "Create a short article with one main heading, two subheadings and three paragraphs."],
    ["Links and Images", "Beginner", "Add navigation links and images to a web page.", "The anchor element creates a hyperlink using href. The img element displays an image using src and should include meaningful alt text.", "<h1>Explore HTML</h1>\n<a href=\"https://developer.mozilla.org/\">Learn HTML</a>\n<br><img src=\"https://placehold.co/400x180\" alt=\"Sample image\">", "Create a page with two useful hyperlinks and one image with descriptive alt text."],
    ["HTML Lists", "Beginner", "Organise information using ordered, unordered and description lists.", "Use ul for unordered lists, ol for numbered lists and li for each list item. dl, dt and dd represent description lists.", "<h2>Technical Skills</h2>\n<ul><li>HTML</li><li>CSS</li><li>JavaScript</li></ul>\n<h2>Project Steps</h2><ol><li>Plan</li><li>Design</li><li>Develop</li></ol>", "Create an unordered list of five skills and an ordered list of five development steps."],
    ["HTML Tables", "Intermediate", "Display structured information in rows and columns.", "Use table for a table, tr for rows, th for header cells and td for data cells. Caption describes the table.", "<table border=\"1\">\n<caption>Student Marks</caption>\n<tr><th>Name</th><th>Marks</th></tr>\n<tr><td>Aarav</td><td>85</td></tr>\n<tr><td>Meera</td><td>92</td></tr></table>", "Build a student marks table with roll number, name, subject and marks for three students."],
    ["HTML Forms and Inputs", "Intermediate", "Collect information using form controls.", "The form element groups controls. Associate labels with inputs. Common types include text, email, password, number, date and radio.", "<form>\n<label for=\"name\">Name:</label><input id=\"name\" name=\"name\" required>\n<br><label for=\"email\">Email:</label><input id=\"email\" name=\"email\" type=\"email\">\n<button type=\"submit\">Register</button></form>", "Create a student registration form with name, email, mobile number, date of birth and submit button."],
    ["Semantic HTML5 and Mini Project", "Intermediate", "Structure a complete page using meaningful HTML5 elements.", "Semantic elements describe page regions: header, nav, main, section, article, aside and footer. They improve structure and accessibility.", "<header><h1>My Portfolio</h1></header>\n<nav><a href=\"#about\">About</a></nav>\n<main><section id=\"about\"><h2>About Me</h2><p>Engineering Student</p></section>\n<article><h2>My Project</h2><p>Student Portal</p></article></main>\n<footer>Contact: student@example.com</footer>", "Build a portfolio using semantic elements, headings, profile image, links, skills list and contact form."]
  ];

  const tasks = [
    "Create the HTML document structure and page title",
    "Add a header with your name and navigation links",
    "Create an About Me section with a paragraph and image",
    "Display technical skills using an HTML list",
    "Add a projects table with at least two projects",
    "Create a contact form and a footer"
  ];

  const qs = [
    ["What does HTML stand for?", ["HyperText Markup Language", "HighText Machine Language", "Hyper Transfer Main Language", "Home Tool Markup Language"], 0, "HTML stands for HyperText Markup Language."],
    ["Which element contains visible page content?", ["head", "body", "title", "meta"], 1, "The body element contains content displayed in the browser."],
    ["Which element creates a hyperlink?", ["img", "link", "a", "href"], 2, "The a element creates hyperlinks; href specifies the destination."],
    ["Which element creates a numbered list?", ["ul", "li", "dl", "ol"], 3, "The ol element represents an ordered list."],
    ["Which input type is designed for email addresses?", ["text", "email", "password", "number"], 1, "The email input type provides browser email-format validation."]
  ];

  let sb, user, profile;
  let lessonDone = new Set();
  let projectDone = new Set();
  let lessonIndex = 0;
  let view = "lessons";
  let quizIndex = 0;
  let answers = [];
  let locked = false;
  let signup = false;
  let lastCode = lessons[0][4];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

  const msg = (id, t, kind = "") => {
    const el = $(id);
    if (!el) return;
    el.textContent = t;
    el.className = "message " + kind;
  };

  function ready() {
    return window.SUPABASE_URL &&
      !window.SUPABASE_URL.includes("YOUR_") &&
      window.SUPABASE_ANON_KEY &&
      !window.SUPABASE_ANON_KEY.includes("YOUR_");
  }

  // NAVIGATION
  function setView(v) {
    const target = $("view-" + v);

    if (!target) {
      console.error("View not found:", v);
      return;
    }

    if (v === "teacher" && (!profile || profile.role !== "teacher")) {
      alert("Teacher access is restricted.");
      return;
    }

    view = v;

    document.querySelectorAll(".view").forEach(section => {
      section.classList.add("hidden");
    });

    target.classList.remove("hidden");

    document.querySelectorAll(".nav").forEach(button => {
      button.classList.toggle("active", button.dataset.view === v);
    });

    if (v === "teacher") {
      teacherData();
    }
  }

  // PROFILE AND ROLE
  async function profileLoad() {
    const { data, error } = await sb
      .from("profiles")
      .select("id,full_name,role")
      .eq("id", user.id)
      .single();

    if (error) throw error;

    profile = data;

    $("user-name").textContent = profile.full_name || user.email;
    $("role").textContent = profile.role;

    const teacherButton = document.querySelector(
      'button[data-view="teacher"]'
    );

    if (teacherButton) {
      const isTeacher = profile.role === "teacher";

      teacherButton.classList.toggle("hidden", !isTeacher);
      teacherButton.disabled = !isTeacher;
      teacherButton.setAttribute("aria-hidden", String(!isTeacher));
    }
  }

  // PROGRESS
  async function progressLoad() {
    const [l, p] = await Promise.all([
      sb.from("lesson_progress")
        .select("lesson_index,completed")
        .eq("user_id", user.id),

      sb.from("project_progress")
        .select("task_index,completed")
        .eq("user_id", user.id)
    ]);

    if (l.error) throw l.error;
    if (p.error) throw p.error;

    lessonDone = new Set(
      l.data.filter(x => x.completed).map(x => x.lesson_index)
    );

    projectDone = new Set(
      p.data.filter(x => x.completed).map(x => x.task_index)
    );

    stats();
    lessonList();
    projectRender();
  }

  function stats() {
    $("stat-lessons").textContent = `${lessonDone.size} / 8`;
    $("stat-percent").textContent =
      Math.round(lessonDone.size / 8 * 100) + "%";
    $("stat-project").textContent = `${projectDone.size} / 6`;
  }

  // LESSONS
  function lessonList() {
    $("lesson-list").innerHTML = lessons.map((l, i) => `
      <button class="lesson-item ${i === lessonIndex ? "selected" : ""}"
              data-i="${i}">
        <span class="num">${lessonDone.has(i) ? "✓" : i + 1}</span>
        <span>
          <b>${esc(l[0])}</b>
          <small>${l[1]}</small>
        </span>
      </button>
    `).join("");

    document.querySelectorAll("[data-i]").forEach(button => {
      button.onclick = () => {
        lessonIndex = Number(button.dataset.i);
        lessonList();
        lessonDetail();
      };
    });
  }

  function lessonDetail() {
    const l = lessons[lessonIndex];

    $("lesson-detail").innerHTML = `
      <span class="pill">${l[1]}</span>
      <h2>${esc(l[0])}</h2>
      <h3>Learning objective</h3>
      <p>${esc(l[2])}</p>
      <h3>Concept explanation</h3>
      <p>${esc(l[3])}</p>
      <h3>Example code</h3>
      <pre class="code">${esc(l[4])}</pre>
      <div class="callout">
        <b>Try it yourself</b>
        <p>${esc(l[5])}</p>
      </div>
      <div class="actions">
        <button id="to-lab" class="secondary">
          Open example in Code Lab
        </button>
        <button id="mark" class="primary">
          ${lessonDone.has(lessonIndex) ? "Completed ✓" : "Mark lesson complete"}
        </button>
      </div>
    `;

    $("to-lab").onclick = () => {
      $("editor").value = l[4];
      lastCode = l[4];
      setView("lab");
    };

    $("mark").onclick = lessonToggle;
  }

  async function lessonToggle() {
    const done = !lessonDone.has(lessonIndex);

    const { error } = await sb.from("lesson_progress").upsert({
      user_id: user.id,
      lesson_index: lessonIndex,
      completed: done,
      updated_at: new Date().toISOString()
    }, {
      onConflict: "user_id,lesson_index"
    });

    if (error) return alert(error.message);

    done
      ? lessonDone.add(lessonIndex)
      : lessonDone.delete(lessonIndex);

    stats();
    lessonList();
    lessonDetail();
  }

  // MINI PROJECT
  function projectRender() {
    $("checklist").innerHTML = tasks.map((t, i) => `
      <label class="check">
        <input type="checkbox"
               data-task="${i}"
               ${projectDone.has(i) ? "checked" : ""}>
        <span>${esc(t)}</span>
      </label>
    `).join("");

    document.querySelectorAll("[data-task]").forEach(c => {
      c.onchange = async () => {
        const i = Number(c.dataset.task);
        const done = c.checked;

        const { error } = await sb.from("project_progress").upsert({
          user_id: user.id,
          task_index: i,
          completed: done,
          updated_at: new Date().toISOString()
        }, {
          onConflict: "user_id,task_index"
        });

        if (error) {
          c.checked = !done;
          return alert(error.message);
        }

        done
          ? projectDone.add(i)
          : projectDone.delete(i);

        stats();
        projectRender();
      };
    });

    $("project-bar").style.width =
      projectDone.size / 6 * 100 + "%";

    $("project-label").textContent =
      `${projectDone.size} of 6 requirements completed`;
  }

  // HTML CODE LAB
  function preview() {
    const code = $("editor").value;
    $("preview").srcdoc = code;
    lastCode = code;
  }

  // QUIZ
  function quizRender() {
    const q = qs[quizIndex];
    const selected = answers[quizIndex];

    $("quiz-card").innerHTML = `
      <small class="eyebrow">
        QUESTION ${quizIndex + 1} OF 5
      </small>

      <div class="track">
        <div class="fill"
             style="width:${(quizIndex + 1) / 5 * 100}%">
        </div>
      </div>

      <h2>${esc(q[0])}</h2>

      <div>
        ${q[1].map((a, i) => `
          <label class="answer">
            <input type="radio"
                   name="answer"
                   value="${i}"
                   ${selected === i ? "checked" : ""}
                   ${locked ? "disabled" : ""}>
            <span>${esc(a)}</span>
          </label>
        `).join("")}
      </div>

      <div id="feedback"></div>

      <div class="actions">
        ${locked
          ? '<button id="next" class="primary">Next</button>'
          : '<button id="check" class="primary" disabled>Check answer</button>'}
        <button id="restart" class="ghost">Restart</button>
      </div>
    `;

    if (!locked) {
      document.querySelectorAll('[name="answer"]').forEach(r => {
        r.onchange = () => {
          answers[quizIndex] = Number(r.value);
          $("check").disabled = false;
        };
      });

      $("check").onclick = () => {
        locked = true;
        quizRender();
      };
    } else {
      $("feedback").innerHTML = `
        <div class="callout ${selected === q[2] ? "success" : "warning"}">
          <b>${selected === q[2] ? "Correct!" : "Review this answer"}</b>
          <p>${esc(q[3])}</p>
          <small>Correct: ${esc(q[1][q[2]])}</small>
        </div>
      `;

      $("next").onclick = () => {
        if (quizIndex < 4) {
          quizIndex++;
          locked = false;
          quizRender();
        } else {
          const score = answers.reduce(
            (n, a, i) => n + (a === qs[i][2] ? 1 : 0), 0
          );

          $("quiz-card").innerHTML = `
            <h2>Quiz complete: ${score} / 5</h2>
            <p>${score >= 4
              ? "Excellent work!"
              : "Review the lessons and try again."}</p>
            <button id="again" class="primary">Try again</button>
          `;

          $("again").onclick = quizReset;
        }
      };
    }

    $("restart").onclick = quizReset;
  }

  function quizReset() {
    quizIndex = 0;
    answers = [];
    locked = false;
    quizRender();
  }

  // TEACHER DASHBOARD
  async function teacherData() {
    if (!profile || profile.role !== "teacher") {
      msg("teacher-message", "Teacher access is not available.", "error");
      return;
    }

    $("teacher-rows").innerHTML =
      "<tr><td colspan='4'>Loading student data…</td></tr>";

    msg("teacher-message", "");

    try {
      const { data: students, error } = await sb
        .from("profiles")
        .select("id,full_name")
        .eq("role", "student")
        .order("full_name");

      if (error) throw error;

      if (!students || students.length === 0) {
        $("teacher-rows").innerHTML =
          "<tr><td colspan='4'>No student accounts yet.</td></tr>";
        return;
      }

      const ids = students.map(s => s.id);

      const [lessonsResult, projectsResult] = await Promise.all([
        sb.from("lesson_progress")
          .select("user_id,updated_at")
          .in("user_id", ids)
          .eq("completed", true),

        sb.from("project_progress")
          .select("user_id,updated_at")
          .in("user_id", ids)
          .eq("completed", true)
      ]);

      if (lessonsResult.error) throw lessonsResult.error;
      if (projectsResult.error) throw projectsResult.error;

      const lessonRecords = lessonsResult.data || [];
      const projectRecords = projectsResult.data || [];

      $("teacher-rows").innerHTML = students.map(student => {
        const ls = lessonRecords.filter(
          x => x.user_id === student.id
        );

        const ps = projectRecords.filter(
          x => x.user_id === student.id
        );

        const dates = [...ls, ...ps]
          .map(x => x.updated_at)
          .filter(Boolean)
          .sort()
          .reverse();

        const latestDate = dates[0];

        return `
          <tr>
            <td>${esc(student.full_name || "Student")}</td>
            <td>${ls.length}/8</td>
            <td>${ps.length}/6</td>
            <td>${latestDate
              ? new Date(latestDate).toLocaleDateString()
              : "—"}</td>
          </tr>
        `;
      }).join("");

    } catch (error) {
      console.error("Teacher dashboard error:", error);
      msg("teacher-message", error.message, "error");
      $("teacher-rows").innerHTML =
        "<tr><td colspan='4'>Unable to load student data.</td></tr>";
    }
  }

  // AUTHENTICATION
  async function authSubmit(e) {
    e.preventDefault();

    msg("auth-message", "Please wait…");

    const email = $("email").value.trim();
    const password = $("password").value;

    try {
      if (signup) {
        const full = $("name").value.trim();

        if (!full) throw Error("Enter your full name.");

        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: full }
          }
        });

        if (error) throw error;

        if (data.session) {
          user = data.user;
          await profileLoad();
          await progressLoad();
          launch();
        } else {
          msg(
            "auth-message",
            "Account created. Check your email if confirmation is enabled, then sign in.",
            "success"
          );
        }

      } else {
        const { data, error } = await sb.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        user = data.user;
        await profileLoad();
        await progressLoad();
        launch();
      }

    } catch (err) {
      console.error("Authentication error:", err);
      msg("auth-message", err.message, "error");
    }
  }

  function launch() {
    $("auth").classList.add("hidden");
    $("app").classList.remove("hidden");

    lessonDetail();
    lessonList();
    quizRender();
  }

  function mode(v) {
    signup = v;

    $("login-tab").classList.toggle("active", !v);
    $("signup-tab").classList.toggle("active", v);
    $("name").classList.toggle("hidden", !v);
    $("name-label").classList.toggle("hidden", !v);
    $("name").required = v;

    $("auth-submit").textContent =
      v ? "Create student account" : "Sign in";

    msg("auth-message", "");
  }

  // APPLICATION INITIALIZATION
  async function boot() {
    if (!ready()) {
      msg(
        "auth-message",
        "Setup required: add your Supabase URL and publishable key to config.js.",
        "error"
      );

      $("auth-form").onsubmit = e => {
        e.preventDefault();
        msg("auth-message", "Configure config.js, then reload.", "error");
      };

      return;
    }

    sb = window.supabase.createClient(
      window.SUPABASE_URL,
      window.SUPABASE_ANON_KEY
    );

    $("auth-form").onsubmit = authSubmit;

    $("login-tab").onclick = () => mode(false);
    $("signup-tab").onclick = () => mode(true);

    $("logout").onclick = async () => {
      await sb.auth.signOut();
      location.reload();
    };

    // Navigation: use event delegation so dynamically updated
    // navigation buttons continue to respond to clicks.
    document.addEventListener("click", event => {
      const button = event.target.closest(".nav[data-view]");

      if (!button || button.disabled || button.classList.contains("hidden")) {
        return;
      }

      setView(button.dataset.view);
    });

    $("run").onclick = preview;

    $("load").onclick = () => {
      $("editor").value = lessons[lessonIndex][4];
      preview();
    };

    $("reset").onclick = () => {
      $("editor").value = lastCode;
      preview();
    };

    $("project-lab").onclick = () => setView("lab");

    $("refresh").onclick = teacherData;

    $("editor").value = lessons[0][4];
    preview();

    const { data: { session } } = await sb.auth.getSession();

    if (session) {
      try {
        user = session.user;

        await profileLoad();
        await progressLoad();

        launch();

      } catch (e) {
        console.error("Account setup issue:", e);
        msg("auth-message", "Account setup issue: " + e.message, "error");
      }
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
