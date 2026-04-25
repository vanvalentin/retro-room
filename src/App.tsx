import { type CSSProperties, useEffect, useMemo, useState } from "react";

type Phase = "Lobby" | "Writing" | "Grouping" | "Voting" | "Discussion" | "Actions";
type ExportFormat = "Markdown" | "CSV" | "Jira" | "Linear" | "GitHub";

type Participant = {
  id: string;
  name: string;
  avatar: string;
  color: string;
  x: number;
  y: number;
  reaction?: string;
};

type Template = {
  id: string;
  name: string;
  columns: string[];
};

type Note = {
  id: string;
  column: string;
  text: string;
  author: string;
  anonymous: boolean;
  votes: number;
  revealed: boolean;
};

type ActionItem = {
  id: string;
  text: string;
  owner: string;
  source?: string;
  done: boolean;
};

type MusicOption = {
  id: string;
  title: string;
  youtubeId: string;
  votes: number;
};

const phases: Phase[] = ["Lobby", "Writing", "Grouping", "Voting", "Discussion", "Actions"];

const phaseDurations: Record<Phase, number> = {
  Lobby: 5 * 60,
  Writing: 8 * 60,
  Grouping: 5 * 60,
  Voting: 3 * 60,
  Discussion: 10 * 60,
  Actions: 5 * 60,
};

const templates: Template[] = [
  {
    id: "classic",
    name: "Classic Retro",
    columns: ["Went Well", "Could Be Better", "Improvements"],
  },
  {
    id: "start-stop-continue",
    name: "Start / Stop / Continue",
    columns: ["Start", "Stop", "Continue"],
  },
  {
    id: "mad-sad-glad",
    name: "Mad / Sad / Glad",
    columns: ["Mad", "Sad", "Glad"],
  },
  {
    id: "four-ls",
    name: "4Ls",
    columns: ["Liked", "Learned", "Lacked", "Longed For"],
  },
];

const initialParticipants: Participant[] = [
  { id: "you", name: "You", avatar: "dev", color: "#2563eb", x: 108, y: 214 },
  { id: "alison", name: "Alison", avatar: "pm", color: "#e11d48", x: 646, y: 300 },
  { id: "brad", name: "Brad", avatar: "qa", color: "#92400e", x: 408, y: 300 },
  { id: "morgan", name: "Morgan", avatar: "ux", color: "#7c3aed", x: 760, y: 384 },
  { id: "steven", name: "Steven", avatar: "ops", color: "#047857", x: 176, y: 332 },
];

const initialNotes: Note[] = [
  {
    id: "note-1",
    column: "Went Well",
    text: "Daily handoffs felt smoother this sprint.",
    author: "Alison",
    anonymous: false,
    votes: 2,
    revealed: true,
  },
  {
    id: "note-2",
    column: "Could Be Better",
    text: "Ticket scope changed after refinement.",
    author: "Anonymous",
    anonymous: true,
    votes: 3,
    revealed: true,
  },
  {
    id: "note-3",
    column: "Improvements",
    text: "Reserve 10 minutes to confirm acceptance criteria.",
    author: "You",
    anonymous: false,
    votes: 1,
    revealed: true,
  },
];

const musicSeed: MusicOption[] = [
  { id: "lofi", title: "Lofi Girl - beats to relax/study to", youtubeId: "jfKfPfyJRdk", votes: 3 },
  { id: "synthwave", title: "Synthwave Radio", youtubeId: "4xDzrJKXOOY", votes: 1 },
  { id: "jazz", title: "Coffee Shop Jazz Radio", youtubeId: "Dx5qFachd3A", votes: 2 },
];

const reactions = ["👍", "❤️", "❓", "🎉"];

function App() {
  const [participants, setParticipants] = useState<Participant[]>(initialParticipants);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0].id);
  const [phase, setPhase] = useState<Phase>("Lobby");
  const [timeLeft, setTimeLeft] = useState(phaseDurations.Lobby);
  const [timerRunning, setTimerRunning] = useState(false);
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [noteText, setNoteText] = useState("");
  const [selectedColumn, setSelectedColumn] = useState(templates[0].columns[0]);
  const [anonymousNotes, setAnonymousNotes] = useState(false);
  const [notesRevealed, setNotesRevealed] = useState(true);
  const [votingLocked, setVotingLocked] = useState(false);
  const [votedNoteIds, setVotedNoteIds] = useState<string[]>([]);
  const [actionDraft, setActionDraft] = useState("");
  const [actionOwner, setActionOwner] = useState("You");
  const [actions, setActions] = useState<ActionItem[]>([
    {
      id: "action-1",
      text: "Add acceptance criteria check to refinement agenda.",
      owner: "Brad",
      source: "Reserve 10 minutes to confirm acceptance criteria.",
      done: false,
    },
  ]);
  const [musicOptions, setMusicOptions] = useState<MusicOption[]>(musicSeed);
  const [musicVote, setMusicVote] = useState("lofi");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("Markdown");

  const template = useMemo(
    () => templates.find((item) => item.id === selectedTemplateId) ?? templates[0],
    [selectedTemplateId],
  );

  const topMusic = useMemo(
    () => [...musicOptions].sort((a, b) => b.votes - a.votes)[0],
    [musicOptions],
  );

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => b.votes - a.votes),
    [notes],
  );

  const exportText = useMemo(
    () => buildExport(exportFormat, template.columns, notes, actions),
    [actions, exportFormat, notes, template.columns],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const step = event.shiftKey ? 26 : 14;
      const delta = movementForKey(event.key, step);

      if (!delta) {
        return;
      }

      event.preventDefault();
      setParticipants((current) =>
        current.map((participant) =>
          participant.id === "you"
            ? {
                ...participant,
                x: clamp(participant.x + delta.x, 28, 820),
                y: clamp(participant.y + delta.y, 72, 506),
              }
            : participant,
        ),
      );
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }

    const interval = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerRunning]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setParticipants((current) =>
        current.map((participant) => {
          if (participant.id === "you") {
            return participant;
          }

          return {
            ...participant,
            x: clamp(participant.x + Math.round(Math.random() * 18 - 9), 28, 820),
            y: clamp(participant.y + Math.round(Math.random() * 18 - 9), 72, 506),
          };
        }),
      );
    }, 1500);

    return () => window.clearInterval(interval);
  }, []);

  function changeTemplate(templateId: string) {
    const nextTemplate = templates.find((item) => item.id === templateId) ?? templates[0];
    setSelectedTemplateId(nextTemplate.id);
    setSelectedColumn(nextTemplate.columns[0]);
    setNotes((current) =>
      current.map((note, index) => ({
        ...note,
        column: nextTemplate.columns[index % nextTemplate.columns.length],
      })),
    );
  }

  function changePhase(nextPhase: Phase) {
    setPhase(nextPhase);
    setTimeLeft(phaseDurations[nextPhase]);
    setTimerRunning(false);
  }

  function addNote(source: "board" | "post-it") {
    const cleanText = noteText.trim();

    if (!cleanText) {
      return;
    }

    setNotes((current) => [
      {
        id: `note-${Date.now()}`,
        column: selectedColumn,
        text: source === "post-it" ? `Picked up post-it: ${cleanText}` : cleanText,
        author: anonymousNotes ? "Anonymous" : "You",
        anonymous: anonymousNotes,
        votes: 0,
        revealed: notesRevealed,
      },
      ...current,
    ]);
    setNoteText("");
  }

  function toggleVote(noteId: string) {
    if (votingLocked) {
      return;
    }

    const alreadyVoted = votedNoteIds.includes(noteId);

    if (!alreadyVoted && votedNoteIds.length >= 3) {
      return;
    }

    setVotedNoteIds((current) =>
      alreadyVoted ? current.filter((id) => id !== noteId) : [...current, noteId],
    );
    setNotes((current) =>
      current.map((note) =>
        note.id === noteId
          ? { ...note, votes: Math.max(0, note.votes + (alreadyVoted ? -1 : 1)) }
          : note,
      ),
    );
  }

  function addAction(source?: string) {
    const cleanText = (source ?? actionDraft).trim();

    if (!cleanText) {
      return;
    }

    setActions((current) => [
      ...current,
      {
        id: `action-${Date.now()}`,
        text: source ? `Follow up: ${source}` : cleanText,
        owner: actionOwner,
        source,
        done: false,
      },
    ]);
    setActionDraft("");
  }

  function sendReaction(reaction: string) {
    setParticipants((current) =>
      current.map((participant) =>
        participant.id === "you" ? { ...participant, reaction } : participant,
      ),
    );

    window.setTimeout(() => {
      setParticipants((current) =>
        current.map((participant) =>
          participant.id === "you" ? { ...participant, reaction: undefined } : participant,
        ),
      );
    }, 2200);
  }

  function voteForMusic(optionId: string) {
    setMusicOptions((current) =>
      current.map((option) => ({
        ...option,
        votes:
          option.id === optionId
            ? option.votes + 1
            : option.id === musicVote
              ? Math.max(0, option.votes - 1)
              : option.votes,
      })),
    );
    setMusicVote(optionId);
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Retro Room MVP</p>
          <h1>Make Scrum retros feel like a tiny team game.</h1>
          <p>
            A low-infra prototype with a realtime-style room, retro board, timers, voting,
            actionables, reactions, YouTube live music, and exportable outcomes.
          </p>
        </div>
        <div className="decision-card">
          <span>Stack decision</span>
          <strong>React + Vite now, Supabase-ready later</strong>
          <p>
            Avatar presence is simulated in-browser here and designed to move to Supabase
            Realtime presence without persisting every coordinate.
          </p>
        </div>
      </section>

      <section className="workspace">
        <div className="game-card">
          <div className="room-toolbar">
            <div>
              <p className="eyebrow">Room retro / sprint-42</p>
              <h2>{phase} phase</h2>
            </div>
            <div className="reaction-buttons" aria-label="Emoji reactions">
              {reactions.map((reaction) => (
                <button key={reaction} type="button" onClick={() => sendReaction(reaction)}>
                  {reaction}
                </button>
              ))}
            </div>
          </div>

          <div className={`map ${phase === "Voting" ? "map-voting" : ""}`}>
            <div className="zone zone-left">Focus rooms</div>
            <div className="zone zone-top">Product team</div>
            <button
              className="interactable main-board"
              type="button"
              onClick={() => changePhase("Voting")}
            >
              Main board
            </button>
            <button
              className="interactable postit-station"
              type="button"
              onClick={() => addNote("post-it")}
            >
              Pick up post-it
            </button>
            <button
              className="interactable music-corner"
              type="button"
              onClick={() => changePhase("Lobby")}
            >
              Music corner
            </button>
            <button
              className="interactable action-desk"
              type="button"
              onClick={() => changePhase("Actions")}
            >
              Action desk
            </button>
            <div className="couch">Couch</div>
            <div className="coffee">Coffee</div>
            {participants.map((participant) => (
              <div
                className={`avatar ${participant.id === "you" ? "avatar-you" : ""}`}
                key={participant.id}
                style={
                  {
                    left: participant.x,
                    top: participant.y,
                    "--avatar": participant.color,
                  } as CSSProperties
                }
              >
                {participant.reaction ? <span className="reaction-pop">{participant.reaction}</span> : null}
                <span className="avatar-body">{participant.avatar.slice(0, 2).toUpperCase()}</span>
                <span className="avatar-name">{participant.name}</span>
              </div>
            ))}
          </div>

          <div className="movement-help">
            Move with arrow keys or WASD. Shift moves faster. Other avatars drift to mimic
            realtime presence.
          </div>
        </div>

        <aside className="control-card">
          <p className="eyebrow">Facilitator controls</p>
          <label>
            Template
            <select value={selectedTemplateId} onChange={(event) => changeTemplate(event.target.value)}>
              {templates.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <div className="phase-grid">
            {phases.map((item) => (
              <button
                className={item === phase ? "active" : ""}
                key={item}
                type="button"
                onClick={() => changePhase(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="timer">
            <strong>{formatTime(timeLeft)}</strong>
            <div>
              <button type="button" onClick={() => setTimerRunning((current) => !current)}>
                {timerRunning ? "Pause" : "Start"}
              </button>
              <button type="button" onClick={() => setTimeLeft(phaseDurations[phase])}>
                Reset
              </button>
            </div>
          </div>

          <label className="checkbox-row">
            <input
              checked={notesRevealed}
              type="checkbox"
              onChange={(event) => setNotesRevealed(event.target.checked)}
            />
            Reveal new notes immediately
          </label>
          <label className="checkbox-row">
            <input
              checked={anonymousNotes}
              type="checkbox"
              onChange={(event) => setAnonymousNotes(event.target.checked)}
            />
            Anonymous notes
          </label>
          <label className="checkbox-row">
            <input
              checked={votingLocked}
              type="checkbox"
              onChange={(event) => setVotingLocked(event.target.checked)}
            />
            Lock voting
          </label>
        </aside>
      </section>

      <section className={`board-panel ${phase === "Voting" ? "board-glow" : ""}`}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Retro board</p>
            <h2>{template.name}</h2>
          </div>
          <span>{votedNoteIds.length}/3 votes used</span>
        </div>

        <div className="note-composer">
          <select value={selectedColumn} onChange={(event) => setSelectedColumn(event.target.value)}>
            {template.columns.map((column) => (
              <option key={column} value={column}>
                {column}
              </option>
            ))}
          </select>
          <input
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            placeholder="Write a sticky note..."
          />
          <button type="button" onClick={() => addNote("board")}>
            Add note
          </button>
        </div>

        <div className="columns" style={{ "--column-count": template.columns.length } as CSSProperties}>
          {template.columns.map((column) => (
            <article className="retro-column" key={column}>
              <h3>{column}</h3>
              {notes
                .filter((note) => note.column === column)
                .map((note) => (
                  <div className={`sticky ${note.revealed && notesRevealed ? "" : "sticky-hidden"}`} key={note.id}>
                    <p>{note.revealed && notesRevealed ? note.text : "Hidden until reveal"}</p>
                    <span>{note.anonymous ? "Anonymous" : note.author}</span>
                    <div className="sticky-actions">
                      <button
                        className={votedNoteIds.includes(note.id) ? "active" : ""}
                        disabled={votingLocked}
                        type="button"
                        onClick={() => toggleVote(note.id)}
                      >
                        Vote {note.votes}
                      </button>
                      <button type="button" onClick={() => addAction(note.text)}>
                        Action
                      </button>
                    </div>
                  </div>
                ))}
            </article>
          ))}
        </div>
      </section>

      <section className="lower-grid">
        <article className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Actionables</p>
              <h2>Turn discussion into follow-up</h2>
            </div>
          </div>
          <div className="action-form">
            <input
              value={actionDraft}
              onChange={(event) => setActionDraft(event.target.value)}
              placeholder="Add an action item..."
            />
            <select value={actionOwner} onChange={(event) => setActionOwner(event.target.value)}>
              {participants.map((participant) => (
                <option key={participant.id} value={participant.name}>
                  {participant.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => addAction()}>
              Add
            </button>
          </div>
          <div className="action-list">
            {actions.map((item) => (
              <label className="action-item" key={item.id}>
                <input
                  checked={item.done}
                  type="checkbox"
                  onChange={(event) =>
                    setActions((current) =>
                      current.map((action) =>
                        action.id === item.id ? { ...action, done: event.target.checked } : action,
                      ),
                    )
                  }
                />
                <span>
                  <strong>{item.text}</strong>
                  <small>Owner: {item.owner}</small>
                </span>
              </label>
            ))}
          </div>
        </article>

        <article className="panel">
          <p className="eyebrow">Music voting</p>
          <h2>Curated YouTube live streams</h2>
          <div className="music-options">
            {musicOptions.map((option) => (
              <button
                className={musicVote === option.id ? "active music-option" : "music-option"}
                key={option.id}
                type="button"
                onClick={() => voteForMusic(option.id)}
              >
                <span>{option.title}</span>
                <strong>{option.votes} votes</strong>
              </button>
            ))}
          </div>
          <div className="youtube-frame">
            <iframe
              title={topMusic.title}
              src={`https://www.youtube.com/embed/${topMusic.youtubeId}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </article>

        <article className="panel export-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">End of retro</p>
              <h2>Export summary</h2>
            </div>
            <select value={exportFormat} onChange={(event) => setExportFormat(event.target.value as ExportFormat)}>
              <option>Markdown</option>
              <option>CSV</option>
              <option>Jira</option>
              <option>Linear</option>
              <option>GitHub</option>
            </select>
          </div>
          <textarea readOnly value={exportText} />
          <button type="button" onClick={() => void navigator.clipboard?.writeText(exportText)}>
            Copy export
          </button>
        </article>

        <article className="panel">
          <p className="eyebrow">Implementation guardrails</p>
          <h2>Low-infra path</h2>
          <ul className="risk-list">
            <li>Deploy the frontend on Vercel, Netlify, or Cloudflare Pages.</li>
            <li>Use Supabase for Postgres, anonymous room auth, and realtime presence.</li>
            <li>Broadcast avatar positions ephemerally; persist notes, votes, timers, actions, and music votes.</li>
            <li>Use licensed/open pixel-art packs, not copied Gather.town assets.</li>
            <li>YouTube streams stay opt-in client embeds because autoplay differs by browser.</li>
          </ul>
          <div className="top-votes">
            <h3>Top discussion tickets</h3>
            {sortedNotes.slice(0, 3).map((note) => (
              <span key={note.id}>
                {note.votes} votes - {note.text}
              </span>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

function movementForKey(key: string, step: number) {
  const normalized = key.toLowerCase();

  if (normalized === "arrowup" || normalized === "w") {
    return { x: 0, y: -step };
  }

  if (normalized === "arrowdown" || normalized === "s") {
    return { x: 0, y: step };
  }

  if (normalized === "arrowleft" || normalized === "a") {
    return { x: -step, y: 0 };
  }

  if (normalized === "arrowright" || normalized === "d") {
    return { x: step, y: 0 };
  }

  return undefined;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function buildExport(format: ExportFormat, columns: string[], notes: Note[], actions: ActionItem[]) {
  if (format === "CSV") {
    const rows = [
      ["type", "column", "text", "owner_or_author", "votes"],
      ...notes.map((note) => ["note", note.column, note.text, note.author, String(note.votes)]),
      ...actions.map((action) => ["action", "", action.text, action.owner, ""]),
    ];

    return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
  }

  if (format === "Jira") {
    return [
      "h2. Retro summary",
      ...columns.flatMap((column) => [
        `h3. ${column}`,
        ...notes
          .filter((note) => note.column === column)
          .map((note) => `* (${note.votes}) ${note.text}`),
      ]),
      "h3. Action items",
      ...actions.map((action) => `* [ ] ${action.text} - ${action.owner}`),
    ].join("\n");
  }

  if (format === "Linear" || format === "GitHub") {
    return [
      "## Retro Follow-up",
      "",
      "### Top Notes",
      ...[...notes]
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 5)
        .map((note) => `- [${note.votes} votes] ${note.text}`),
      "",
      "### Action Items",
      ...actions.map((action) => `- [ ] ${action.text} (@${action.owner})`),
    ].join("\n");
  }

  return [
    "# Retro Summary",
    "",
    ...columns.flatMap((column) => [
      `## ${column}`,
      ...notes
        .filter((note) => note.column === column)
        .map((note) => `- ${note.text} (${note.votes} votes, ${note.author})`),
      "",
    ]),
    "## Action Items",
    ...actions.map((action) => `- [${action.done ? "x" : " "}] ${action.text} - ${action.owner}`),
  ].join("\n");
}

function csvEscape(value: string) {
  return `"${value.replace(/"/g, "\"\"")}"`;
}

export default App;
