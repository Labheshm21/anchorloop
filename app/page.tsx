"use client";

import { type CSSProperties, useMemo, useState } from "react";
import campusResources from "../data/campus-resources.json";

type View = "student" | "signals" | "advisor" | "wellbeing" | "trends";
type Status = "new" | "reviewing" | "contacted" | "appointment arranged" | "completed";
type TaskPriority = "high" | "normal" | "scheduled";
type ScheduleType = "course" | "deadline" | "work" | "life" | "support";
type AssignmentStatus = "submitted" | "missing" | "late";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const hours = [8, 10, 12, 14, 16, 18, 20, 22];

const courses = [
  { code: "MAT 201", name: "Calculus II", instructor: "Dr. Shah", missed: 2, color: "blue" },
  { code: "CHEM 104", name: "General Chemistry Lab", instructor: "Prof. Lewis", missed: 1, color: "green" },
  { code: "BIO 112", name: "Cell Biology", instructor: "Dr. Nguyen", missed: 0, color: "violet" },
  { code: "ENG 210", name: "Writing Seminar", instructor: "Prof. Carter", missed: 1, color: "gold" },
];

const initialSchedule: Array<{ day: number; start: number; end: number; type: ScheduleType; title: string; meta: string }> = [
  { day: 1, start: 9, end: 10.5, type: "course", title: "BIO 112 lecture", meta: "Science Hall 201" },
  { day: 1, start: 11, end: 12.25, type: "course", title: "MAT 201 recitation", meta: "Room B14" },
  { day: 1, start: 16, end: 23, type: "work", title: "Cafe closing shift", meta: "7 paid hours" },
  { day: 2, start: 10, end: 11.25, type: "course", title: "ENG 210 seminar", meta: "Draft workshop" },
  { day: 2, start: 15, end: 23, type: "work", title: "Cafe closing shift", meta: "8 paid hours" },
  { day: 2, start: 18, end: 20, type: "deadline", title: "MAT 201 exam", meta: "High pressure" },
  { day: 3, start: 9, end: 12, type: "course", title: "CHEM 104 lab", meta: "Lab report due" },
  { day: 3, start: 18, end: 20, type: "life", title: "Roommate dinner", meta: "Personal commitment" },
  { day: 3, start: 20, end: 22, type: "deadline", title: "CHEM lab report", meta: "Missing risk" },
  { day: 4, start: 9, end: 12, type: "deadline", title: "Group presentation", meta: "ENG 210" },
  { day: 4, start: 16, end: 23, type: "work", title: "Cafe closing shift", meta: "7 paid hours" },
  { day: 5, start: 11, end: 12, type: "support", title: "Biweekly check-in", meta: "Part of curriculum" },
  { day: 5, start: 14, end: 16, type: "deadline", title: "MAT corrections", meta: "Late submission" },
];

const initialAssignments: Array<{ course: string; item: string; status: AssignmentStatus; week: string }> = [
  { course: "BIO 112", item: "Lab reflection", status: "submitted", week: "Week 5" },
  { course: "MAT 201", item: "Problem set 4", status: "missing", week: "Week 5" },
  { course: "CHEM 104", item: "Lab report", status: "missing", week: "Week 6" },
  { course: "ENG 210", item: "Discussion post", status: "missing", week: "Week 6" },
  { course: "MAT 201", item: "Quiz corrections", status: "late", week: "Week 6" },
];

const taskTriage: Array<{
  title: string;
  course: string;
  priority: TaskPriority;
  reason: string;
  action: string;
}> = [
  {
    title: "MAT 201 exam prep",
    course: "MAT 201",
    priority: "high",
    reason: "Exam is today and course already has repeated missed work.",
    action: "Protect 90 minutes before work shift; ask tutoring for quick review.",
  },
  {
    title: "CHEM 104 lab report",
    course: "CHEM 104",
    priority: "high",
    reason: "Deadline is clustered with work shifts and marked as missing risk.",
    action: "Submit a partial draft or request extension before lab closes.",
  },
  {
    title: "Cafe closing shift",
    course: "Work",
    priority: "normal",
    reason: "Important income commitment, but not an academic deadline.",
    action: "Keep unless a shift trade is available through manager.",
  },
  {
    title: "Roommate dinner",
    course: "Personal",
    priority: "scheduled",
    reason: "Supportive but movable during a high-pressure academic week.",
    action: "Move to Friday evening or shorten to 30 minutes.",
  },
  {
    title: "MAT quiz corrections",
    course: "MAT 201",
    priority: "scheduled",
    reason: "Late, but lower impact than exam prep and lab report.",
    action: "Schedule after Well-Being check-in and one sleep recovery block.",
  },
];

const initialCheckinAnswers = [
  { question: "Week feels manageable", answer: "No" },
  { question: "Sleeping enough to function", answer: "No" },
  { question: "Has someone to talk to", answer: "No" },
  { question: "Work or money affecting school", answer: "Yes" },
  { question: "Open to Well-Being check-in", answer: "Yes" },
];

const resourcesByNeed: Record<string, string[]> = {
  overwhelmed: ["center_for_well_being", "peer_support", "academic_advising"],
  academic: ["academic_advising", "tutoring"],
  money: ["financial_assistance", "food_assistance"],
  urgent: ["crisis_contacts"],
};

function AppIcon({ label }: { label: string }) {
  return <span className="icon-dot" aria-hidden="true">{label}</span>;
}

function topFromHour(hour: number) {
  return `${((hour - 8) / 15) * 100}%`;
}

function heightFromHours(start: number, end: number) {
  return `${((end - start) / 15) * 100}%`;
}

export default function Home() {
  const [view, setView] = useState<View>("student");
  const [scheduleItems, setScheduleItems] = useState(initialSchedule);
  const [assignmentItems, setAssignmentItems] = useState(initialAssignments);
  const [checkins, setCheckins] = useState(initialCheckinAnswers);
  const [newTitle, setNewTitle] = useState("Study block");
  const [newDay, setNewDay] = useState(3);
  const [newType, setNewType] = useState<ScheduleType>("deadline");
  const [newStart, setNewStart] = useState(13);
  const [newEnd, setNewEnd] = useState(14.5);
  const [need, setNeed] = useState("overwhelmed");
  const [status, setStatus] = useState<Status>("new");
  const [approved, setApproved] = useState(false);
  const [sent, setSent] = useState(false);
  const [summary, setSummary] = useState(
    "AI found repeated missed coursework across two weeks plus biweekly check-in answers showing low sleep, low manageability, isolation, and work/money pressure. Student is open to a Well-Being check-in."
  );

  const signal = useMemo(() => {
    const missingCount = assignmentItems.filter((item) => item.status === "missing").length;
    const lateCount = assignmentItems.filter((item) => item.status === "late").length;
    const unsafeThemes = checkins.filter((item) => item.answer === "No" || item.answer === "Yes").length;
    const workloadHours = scheduleItems.reduce((total, item) => total + (item.end - item.start), 0);
    return {
      missingCount,
      lateCount,
      unsafeThemes,
      workloadHours,
      review: missingCount >= 2 && unsafeThemes >= 3,
    };
  }, [assignmentItems, checkins, scheduleItems]);

  const aiDraft = `AI found ${signal.missingCount} missing coursework item${signal.missingCount === 1 ? "" : "s"}, ${signal.lateCount} late item${signal.lateCount === 1 ? "" : "s"}, ${signal.workloadHours.toFixed(1)} scheduled hours, and ${signal.unsafeThemes} concerning biweekly check-in theme${signal.unsafeThemes === 1 ? "" : "s"}. ${signal.review ? "A Well-Being human review is recommended." : "Routine support is recommended unless the student requests contact."}`;

  const matchedResources = campusResources.filter((resource) => resourcesByNeed[need]?.includes(resource.id));

  function addScheduleItem() {
    setScheduleItems((items) => [
      ...items,
      {
        day: newDay,
        start: newStart,
        end: Math.max(newStart + 0.5, newEnd),
        type: newType,
        title: newTitle || "New commitment",
        meta: newType === "deadline" ? "Student added" : "Manual entry",
      },
    ]);
  }

  return (
    <main className="app-shell">
      <aside className="rail">
        <div>
          <div className="brand">
            <span className="brand-mark">A</span>
            <div>
              <h1>AnchorLoop</h1>
              <p>AI support signals for campus well-being</p>
            </div>
          </div>
          <nav className="nav">
            <button className={view === "student" ? "active" : ""} onClick={() => setView("student")}>
              <AppIcon label="C" /> Calendar + courses
            </button>
            <button className={view === "signals" ? "active" : ""} onClick={() => setView("signals")}>
              <AppIcon label="A" /> AI signal review
            </button>
            <button className={view === "advisor" ? "active" : ""} onClick={() => setView("advisor")}>
              <AppIcon label="D" /> Advisor view
            </button>
            <button className={view === "wellbeing" ? "active" : ""} onClick={() => setView("wellbeing")}>
              <AppIcon label="W" /> Well-Being queue
            </button>
            <button className={view === "trends" ? "active" : ""} onClick={() => setView("trends")}>
              <AppIcon label="T" /> Campus trends
            </button>
          </nav>
        </div>
        <p className="boundary">
          AI detects repeated concern patterns. Humans handle support decisions. No suicide prediction, diagnosis, private-message monitoring, or faculty stress scores.
        </p>
      </aside>

      {view === "student" && (
        <section className="workspace">
          <header className="topbar">
            <div>
              <p className="eyebrow">Student view</p>
              <h2>Week of Oct 7</h2>
              <p>Courses, deadlines, work shifts, and the required biweekly check-in in one calendar.</p>
            </div>
            <div className="status-strip">
              <article><strong>{signal.missingCount}</strong><span>missing</span></article>
              <article><strong>{signal.lateCount}</strong><span>late</span></article>
              <article className="alert"><strong>Review</strong><span>AI signal</span></article>
            </div>
          </header>

          <section className="student-grid">
            <div className="calendar-panel">
              <div className="calendar-head">
                <div>
                  <p className="step-label">Weekly schedule</p>
                  <h3>Calendar view with courses and workload</h3>
                </div>
                <div className="legend">
                  <span className="course">Course</span>
                  <span className="deadline">Deadline</span>
                  <span className="work">Work</span>
                  <span className="support">Check-in</span>
                </div>
              </div>
              <div className="quick-add">
                <label>
                  Add item
                  <input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} />
                </label>
                <label>
                  Day
                  <select value={newDay} onChange={(event) => setNewDay(Number(event.target.value))}>
                    {days.map((day, index) => <option value={index + 1} key={day}>{day}</option>)}
                  </select>
                </label>
                <label>
                  Type
                  <select value={newType} onChange={(event) => setNewType(event.target.value as ScheduleType)}>
                    <option value="course">Course</option>
                    <option value="deadline">Deadline</option>
                    <option value="work">Work</option>
                    <option value="life">Life</option>
                    <option value="support">Support</option>
                  </select>
                </label>
                <label>
                  Start
                  <input type="number" min="8" max="22" step="0.5" value={newStart} onChange={(event) => setNewStart(Number(event.target.value))} />
                </label>
                <label>
                  End
                  <input type="number" min="8.5" max="23" step="0.5" value={newEnd} onChange={(event) => setNewEnd(Number(event.target.value))} />
                </label>
                <button className="primary-action" onClick={addScheduleItem}>Add</button>
              </div>
              <div className="calendar">
                <div className="time-col">
                  <span />
                  {hours.map((hour) => <time key={hour}>{hour > 12 ? `${hour - 12} PM` : `${hour} AM`}</time>)}
                </div>
                {days.map((day, index) => (
                  <div className="day-lane" key={day}>
                    <div className="day-title">{day}</div>
                    <div className="lane-body">
                      {hours.map((hour) => <div className="hour-line" key={hour} />)}
                      {scheduleItems.filter((item) => item.day === index + 1).map((item) => (
                        <article
                          className={`event ${item.type}`}
                          key={`${item.day}-${item.start}-${item.title}`}
                          style={{
                            "--top": topFromHour(item.start),
                            "--height": heightFromHours(item.start, item.end),
                          } as CSSProperties}
                        >
                          <strong>{item.title}</strong>
                          <span>{item.meta}</span>
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="student-side">
              <section className="panel">
                <p className="step-label">Courses taken</p>
                <div className="course-list">
                  {courses.map((course) => (
                    <article className={`course-card ${course.color}`} key={course.code}>
                      <strong>{course.code}</strong>
                      <span>{course.name}</span>
                      <small>{course.instructor}</small>
                      <em>{course.missed} missed</em>
                    </article>
                  ))}
                </div>
              </section>

              <section className="panel ai-panel">
                <p className="step-label">Biweekly AI check-in</p>
                <h3>Pattern needs human review</h3>
                <div className="answer-list">
                  {checkins.map((item, index) => (
                    <div key={item.question}>
                      <span>{item.question}</span>
                      <select
                        value={item.answer}
                        onChange={(event) => {
                          const next = [...checkins];
                          next[index] = { ...item, answer: event.target.value };
                          setCheckins(next);
                        }}
                      >
                        <option>Yes</option>
                        <option>No</option>
                        <option>Doing okay</option>
                      </select>
                    </div>
                  ))}
                </div>
                <button className="primary-action" onClick={() => setView("signals")}>Review AI signal</button>
              </section>

              <section className="panel triage-panel">
                <p className="step-label">AI task triage</p>
                <h3>What to handle first</h3>
                <div className="triage-list compact">
                  {taskTriage.slice(0, 4).map((task) => (
                    <article className={`triage-item ${task.priority}`} key={task.title}>
                      <div>
                        <strong>{task.title}</strong>
                        <span>{task.course}</span>
                      </div>
                      <em>{task.priority === "scheduled" ? "can schedule" : task.priority}</em>
                    </article>
                  ))}
                </div>
              </section>

              <section className="panel request-panel">
                <p className="step-label">Warm handoff</p>
                <h3>Ask someone to contact me</h3>
                <label>
                  Student-approved summary
                  <textarea value={summary} onChange={(event) => setSummary(event.target.value)} />
                </label>
                <button className="secondary-action" onClick={() => setSummary(aiDraft)}>
                  Refresh AI draft from current inputs
                </button>
                <label className="student-check">
                  <input checked={approved} onChange={(event) => setApproved(event.target.checked)} type="checkbox" />
                  I approve sharing this summary with the Center for Well-Being.
                </label>
                <button className="primary-action" disabled={!approved} onClick={() => setSent(true)}>
                  Send support request
                </button>
                {sent && <p className="student-success">Request sent to Well-Being queue.</p>}
              </section>
            </aside>
          </section>
        </section>
      )}

      {view === "signals" && (
        <section className="workspace">
          <header className="topbar">
            <div>
              <p className="eyebrow">AI signal review</p>
              <h2>Repeated missing work + unsafe check-in themes</h2>
              <p>AI summarizes structured signals and drafts a safe handoff. It does not diagnose or decide crisis action.</p>
            </div>
          </header>

          <section className="signal-grid">
            <div className="panel">
              <div className="section-heading">
                <div>
                  <p className="step-label">Academic feed</p>
                  <h3>Course progress over the last two weeks</h3>
                </div>
                <span className="risk-pill">{signal.missingCount} missing</span>
              </div>
              <div className="assignment-list">
                {assignmentItems.map((item, index) => (
                  <article className={`assignment ${item.status}`} key={`${item.course}-${item.item}`}>
                    <span>{item.week}</span>
                    <strong>{item.course}</strong>
                    <p>{item.item}</p>
                    <select
                      value={item.status}
                      onChange={(event) => {
                        const next = [...assignmentItems];
                        next[index] = { ...item, status: event.target.value as AssignmentStatus };
                        setAssignmentItems(next);
                      }}
                    >
                      <option value="submitted">submitted</option>
                      <option value="missing">missing</option>
                      <option value="late">late</option>
                    </select>
                  </article>
                ))}
              </div>
            </div>

            <div className="panel">
              <p className="step-label">AI reasoning</p>
              <h3>{signal.review ? "Send to Well-Being review" : "Routine support only"}</h3>
              <div className="equation">
                <span>{signal.missingCount} missing submissions</span>
                <b>+</b>
                <span>low sleep</span>
                <b>+</b>
                <span>no one to talk to</span>
                <b>=</b>
                <strong>human review</strong>
              </div>
              <div className="metrics">
                <article><strong>{signal.missingCount}</strong><span>missing submissions</span></article>
                <article><strong>{signal.unsafeThemes}</strong><span>check-in concern themes</span></article>
                <article><strong>{signal.workloadHours}</strong><span>scheduled hours</span></article>
              </div>
              <div className="notice">
                <strong>What AI sends</strong>
                <p>{summary}</p>
                <button className="secondary-action" onClick={() => setSummary(aiDraft)}>Use current AI draft</button>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="section-heading">
              <div>
                <p className="step-label">Verified support match</p>
                <h3>AI can recommend only campus-approved services.</h3>
              </div>
              <select className="small-select" value={need} onChange={(event) => setNeed(event.target.value)}>
                <option value="overwhelmed">Overwhelmed / isolated</option>
                <option value="academic">Academic help</option>
                <option value="money">Food or financial help</option>
                <option value="urgent">Urgent support</option>
              </select>
            </div>
            <div className="resource-grid">
              {matchedResources.map((resource) => (
                <article className="resource" key={resource.id}>
                  <strong>{resource.name}</strong>
                  <span>{resource.description}</span>
                  <small>{resource.contact}</small>
                </article>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="section-heading">
              <div>
                <p className="step-label">AI task priority suggestions</p>
                <h3>High, normal, and can be scheduled later.</h3>
              </div>
            </div>
            <div className="triage-list">
              {taskTriage.map((task) => (
                <article className={`triage-item ${task.priority}`} key={task.title}>
                  <div>
                    <strong>{task.title}</strong>
                    <span>{task.course}</span>
                  </div>
                  <em>{task.priority === "scheduled" ? "can be scheduled" : task.priority}</em>
                  <p>{task.reason}</p>
                  <small>{task.action}</small>
                </article>
              ))}
            </div>
          </section>
        </section>
      )}

      {view === "advisor" && (
        <section className="workspace">
          <header className="topbar">
            <div>
              <p className="eyebrow">Academic advisor</p>
              <h2>Academic load review</h2>
              <p>Advisors see coursework patterns and recommended academic actions, not private well-being answers.</p>
            </div>
          </header>

          <section className="advisor-grid">
            <div className="panel">
              <div className="section-heading">
                <div>
                  <p className="step-label">Recommended academic actions</p>
                  <h3>Reduce the week without exposing private check-in details.</h3>
                </div>
              </div>
              <div className="advisor-actions">
                <article>
                  <strong>Contact MAT 201 instructor</strong>
                  <span>Ask whether quiz corrections can move after exam week.</span>
                </article>
                <article>
                  <strong>Check CHEM 104 lab deadline</strong>
                  <span>Repeated missing work suggests deadline flexibility may prevent course failure.</span>
                </article>
                <article>
                  <strong>Refer to tutoring</strong>
                  <span>Targeted support for MAT 201 and CHEM 104 before next grading checkpoint.</span>
                </article>
              </div>
            </div>

            <div className="panel">
              <p className="step-label">What advisor cannot see</p>
              <h3>Privacy boundary</h3>
              <div className="privacy-list">
                <span>No individual stress score</span>
                <span>No private journal/message monitoring</span>
                <span>No diagnosis or suicide prediction</span>
                <span>No full Well-Being summary unless student consents</span>
              </div>
            </div>
          </section>
        </section>
      )}

      {view === "wellbeing" && (
        <section className="workspace">
          <header className="topbar">
            <div>
              <p className="eyebrow">Center for Well-Being</p>
              <h2>Human review queue</h2>
              <p>Staff see structured signals and the AI-drafted summary, then decide the next support step.</p>
            </div>
          </header>
          <section className="handoff-section">
            <div>
              <p className="step-label">AI-drafted support summary</p>
              <h3>Minimal, reviewable, human-owned.</h3>
              <p className="muted">In production this wording should be professionally reviewed and auditable.</p>
            </div>
            <div className="handoff-form">
              <label>
                Summary sent to Center for Well-Being
                <textarea value={summary} onChange={(event) => setSummary(event.target.value)} />
              </label>
              <label className="check">
                <input checked={approved} onChange={(event) => setApproved(event.target.checked)} type="checkbox" />
                Student has been told this curriculum check-in can route support signals.
              </label>
              <button className="primary-action" disabled={!approved} onClick={() => setSent(true)}>
                Send to queue
              </button>
              {sent && <p className="success">Visible in Well-Being queue.</p>}
            </div>
          </section>
          <section className="queue-panel">
            {!sent ? (
              <p className="empty">No student-approved requests yet. Send the support request from the student calendar to complete the loop.</p>
            ) : (
              <div className="queue-card">
                <div><span>Student</span><strong>Demo Student A</strong></div>
                <div><span>Reason</span><strong>Repeated missing work + check-in concern</strong></div>
                <div className="wide"><span>Student-approved summary</span><p>{summary}</p></div>
                <div><span>Priority</span><strong>Human review needed</strong></div>
                <label>
                  Status
                  <select value={status} onChange={(event) => setStatus(event.target.value as Status)}>
                    <option>new</option>
                    <option>reviewing</option>
                    <option>contacted</option>
                    <option>appointment arranged</option>
                    <option>completed</option>
                  </select>
                </label>
              </div>
            )}
          </section>
        </section>
      )}

      {view === "trends" && (
        <section className="workspace">
          <header className="topbar">
            <div>
              <p className="eyebrow">Campus leadership</p>
              <h2>Anonymous workload trends</h2>
              <p>Use patterns to change staffing, deadlines, financial aid outreach, and course load policy.</p>
            </div>
          </header>
          <section className="trend-grid">
            <article><strong>42%</strong><span>students with repeated missing submissions also reported poor sleep</span></article>
            <article><strong>31%</strong><span>work or money pressure affected coursework</span></article>
            <article><strong>27%</strong><span>students said they had no one to talk to</span></article>
            <article><strong>18%</strong><span>asked for food or financial support</span></article>
            <article><strong>0</strong><span>private messages monitored</span></article>
            <article><strong>0</strong><span>individual stress scores shared with faculty</span></article>
          </section>
        </section>
      )}
    </main>
  );
}
