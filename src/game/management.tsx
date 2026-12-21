import { useEffect, useRef, useState } from "react";
import {
  Check,
  Delete,
  Download,
  KeyRound,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AcademyModal } from "./shared";
import { ProfileAvatar, type ManagementPanel } from "./dashboard";
import {
  activeProfile,
  addProfile,
  avatarIds,
  chapterOneOnlyBackup,
  exportBackup,
  freshApp,
  hashPin,
  mergeProfiles,
  nameKey,
  parseBackup,
  recoverSettings,
  removeProfile,
  resetDifficulty,
  resetStudent,
  validPin,
  validateName,
  type AppState,
  type AvatarId,
  type StudentProfile,
} from "./profiles";
import { difficulties } from "./content";
import { totalStars } from "./state";
import { chapterTwoStars } from "./chapter-two-progress";
import type { Dispatch, SetStateAction } from "react";
import { TeacherRewardsPanel } from "./reward-views";

export function Management({
  panel,
  setPanel,
  app,
  setApp,
  restoreApp,
  teacherMode,
  setTeacherMode,
  notify,
  onChanged,
  container,
  rewardPreview,
  setRewardPreview,
}: {
  panel: ManagementPanel;
  setPanel: (p: ManagementPanel) => void;
  app: AppState;
  setApp: Dispatch<SetStateAction<AppState>>;
  restoreApp: (app: AppState) => void;
  teacherMode: boolean;
  setTeacherMode: (v: boolean) => void;
  notify: (text: string) => void;
  onChanged: () => void;
  container: HTMLElement | null;
  rewardPreview: boolean;
  setRewardPreview: (value: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<AvatarId>("team");
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<StudentProfile | null>(null);
  const [error, setError] = useState("");
  const [pin, setPin] = useState("");
  const [pinStep, setPinStep] = useState<"current" | "new" | "confirm">("current");
  const [newPin, setNewPin] = useState("");
  const [resetStep, setResetStep] = useState(0);
  const [resetText, setResetText] = useState("");
  const [imported, setImported] = useState<AppState | null>(null);
  const [filename, setFilename] = useState("");
  const [legacyBackup, setLegacyBackup] = useState(false);
  const [choices, setChoices] = useState<Record<string, "existing" | "imported">>({});
  const [method, setMethod] = useState<"merge" | "replace">("merge");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    setError("");
    setPin("");
    setPinStep("current");
    setNewPin("");
    setResetStep(0);
    setResetText("");
    setName("");
    setEditing(null);
    setRemoving(null);
    setImported(null);
    setChoices({});
    setMethod("merge");
    setAvatar("team");
  }, [panel]);
  const student = activeProfile(app);
  const level = difficulties.find((d) => d.id === app.settings.difficulty);
  const resetPanel =
    panel === "reset-difficulty" || panel === "reset-student" || panel === "reset-all";
  const title =
    panel === "profiles"
      ? "Our classroom profiles"
      : panel === "rewards"
        ? "Teacher Rewards"
        : panel === "pin"
          ? "Enter Teacher Mode"
          : panel === "change-pin"
            ? "Change teacher PIN"
            : panel === "recovery"
              ? "Reset local settings?"
              : panel === "import"
                ? "Restore a classroom backup"
                : panel === "reset-all"
                  ? resetStep
                    ? "Final confirmation: erase everything"
                    : "Reset everything?"
                  : panel === "reset-student"
                    ? `Reset ${student.name}?`
                    : `Reset ${level?.name} ${level?.level}?`;
  const description =
    panel === "profiles"
      ? "First names or class nicknames only. Every profile has its own adventure."
      : panel === "rewards"
        ? "Grant, revoke, preview, inspect, or reset rewards without changing learning progress."
        : panel === "pin"
          ? "Use the classroom PIN to open teacher controls."
          : panel === "change-pin"
            ? pinStep === "current"
              ? "First, enter the current PIN."
              : pinStep === "new"
                ? "Choose a new PIN with 4–6 digits."
                : "Enter the new PIN again to confirm."
            : panel === "recovery"
              ? "Resets difficulty to Core A2, audio to comfortable defaults with music Off, and the teacher PIN to the original classroom default. Exits Teacher Mode. Every student, avatar, and all progress at all difficulties are kept."
              : panel === "import"
                ? "Preview a versioned JSON backup before changing anything."
                : panel === "reset-all"
                  ? "Deletes every profile, all progress, settings, and the teacher configuration on this device. Starts again with Class Team. Export a backup first."
                  : panel === "reset-student"
                    ? `Deletes all Chapter 1 and Chapter 2 progress for ${student.name} at Easy A1, Core A2, and Challenging B1. Other students and classroom settings are kept.`
                    : `Deletes ${student.name}’s ${level?.name} ${level?.level} progress, stars, attempts, power-ups, achievements, overrides, and reflection. Other difficulties and students are kept.`;
  const saveProfile = () => {
    const validation = validateName(name, app, editing ?? undefined);
    if (validation) {
      setError(validation);
      return;
    }
    try {
      if (editing)
        setApp((a) => ({
          ...a,
          profiles: a.profiles.map((p) =>
            p.id === editing ? { ...p, name: name.trim(), avatar } : p,
          ),
        }));
      else {
        setApp((a) => addProfile(a, name, avatar));
        onChanged();
      }
      notify(
        editing
          ? "Profile updated. Progress is unchanged."
          : `${name.trim()} is ready for a new adventure.`,
      );
      setEditing(null);
      setName("");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this profile.");
    }
  };
  const submitPin = () => {
    if (!validPin(pin)) {
      setError("Enter 4–6 digits.");
      return;
    }
    if (panel === "pin") {
      if (hashPin(pin) !== app.teacher.pinHash) {
        setError("That PIN is not correct. Try again.");
        setPin("");
        return;
      }
      setTeacherMode(true);
      setPanel(null);
      notify("Teacher controls active. Unlocks do not award progress.");
      return;
    }
    if (pinStep === "current") {
      if (hashPin(pin) !== app.teacher.pinHash) {
        setError("The current PIN is not correct.");
        setPin("");
        return;
      }
      setPinStep("new");
    } else if (pinStep === "new") {
      setNewPin(pin);
      setPinStep("confirm");
    } else {
      if (pin !== newPin) {
        setError("The confirmation does not match. Enter the new PIN again.");
        setPin("");
        return;
      }
      setApp((a) => ({ ...a, teacher: { pinHash: hashPin(pin) } }));
      setPanel(null);
      notify("Teacher PIN changed.");
    }
    setError("");
    setPin("");
  };
  const pickFile = async (file?: File) => {
    if (!file) return;
    setError("");
    setImported(null);
    try {
      if (file.size > 5_000_000) throw new Error("Choose a backup smaller than 5 MB.");
      const raw = await file.text();
      const next = parseBackup(raw);
      setImported(next);
      setLegacyBackup(chapterOneOnlyBackup(raw));
      setFilename(file.name);
      setChoices({});
    } catch (e) {
      const text = e instanceof Error ? e.message : "Could not read this backup.";
      setError(text);
      notify(text);
    }
  };
  const restore = () => {
    if (!imported) return;
    try {
      const next = method === "replace" ? imported : mergeProfiles(app, imported, choices);
      restoreApp(next);
      setTeacherMode(false);
      onChanged();
      setPanel(null);
      notify(
        method === "replace"
          ? "Backup restored. All profiles and settings are now loaded."
          : "Profiles merged. Existing classroom settings and PIN were kept.",
      );
    } catch (e) {
      const text = e instanceof Error ? e.message : "Could not restore this backup.";
      setError(text);
      notify(text);
    }
  };
  const reset = () => {
    if (!teacherMode) {
      setError("Enter Teacher Mode before resetting progress.");
      return;
    }
    if (panel === "reset-all" && resetStep === 0) {
      setResetStep(1);
      return;
    }
    if (panel === "reset-all" && resetText !== "RESET") return;
    if (panel === "reset-all") {
      restoreApp(freshApp());
      setTeacherMode(false);
    } else if (panel === "reset-student") setApp(resetStudent);
    else setApp(resetDifficulty);
    onChanged();
    setPanel(null);
    notify(
      panel === "reset-all"
        ? "All data reset. A fresh Class Team is ready."
        : "Selected progress reset. Other progress is unchanged.",
    );
  };
  return (
    <AcademyModal
      open={panel !== null}
      title={title}
      description={description}
      onClose={() => setPanel(null)}
      container={container}
    >
      {panel === "rewards" && teacherMode && (
        <TeacherRewardsPanel
          app={app}
          setApp={setApp}
          notify={notify}
          preview={rewardPreview}
          setPreview={setRewardPreview}
        />
      )}
      {panel === "profiles" && (
        <div className="profiles-manager">
          <div className="profiles-list">
            {app.profiles.map((p) => (
              <div
                key={p.id}
                className={`profile-list-row ${p.id === app.activeProfileId ? "active" : ""}`}
              >
                <Button
                  variant="ghost"
                  className="profile-select"
                  aria-label={`Select ${p.name}`}
                  aria-pressed={p.id === app.activeProfileId}
                  onClick={() => {
                    setApp((a) => ({ ...a, activeProfileId: p.id }));
                    onChanged();
                    notify(`${p.name} selected. Showing their ${level?.name} progress.`);
                  }}
                >
                  <ProfileAvatar avatar={p.avatar} small />
                  <span>{p.name}</span>
                  {p.id === app.activeProfileId && <Check size={15} />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${p.name}`}
                  title={`Edit ${p.name}`}
                  onClick={() => {
                    setEditing(p.id);
                    setName(p.name);
                    setAvatar(p.avatar);
                    setError("");
                  }}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${p.name}`}
                  title={`Remove ${p.name}`}
                  disabled={app.profiles.length === 1}
                  onClick={() => {
                    setRemoving(p);
                    setError("");
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
          {removing ? (
            <div className="remove-profile-confirm">
              <strong>Remove {removing.name}?</strong>
              <p>
                This deletes their progress at all three difficulties. Other profiles are kept. This
                cannot be undone without a backup.
              </p>
              <div>
                <Button variant="outline" onClick={() => setRemoving(null)}>
                  Keep profile
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    try {
                      setApp((a) => removeProfile(a, removing.id));
                      onChanged();
                      setRemoving(null);
                      notify(`${removing.name} and their progress were removed.`);
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "Could not remove profile.");
                    }
                  }}
                >
                  Delete profile
                </Button>
              </div>
            </div>
          ) : (
            <form
              className="profile-form"
              onSubmit={(e) => {
                e.preventDefault();
                saveProfile();
              }}
            >
              <div className="profile-form-heading">
                <h3>{editing ? "Edit profile" : "Add a student or team"}</h3>
                {editing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditing(null);
                      setName("");
                    }}
                  >
                    Cancel edit
                  </Button>
                )}
              </div>
              <label htmlFor="profile-name">First name or class nickname</label>
              <input
                id="profile-name"
                maxLength={30}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                autoComplete="off"
                placeholder="e.g. Amina or Blue Team"
              />
              <fieldset className="avatar-choices">
                <legend>Choose an avatar</legend>
                {avatarIds.map((a) => (
                  <Button
                    type="button"
                    variant="ghost"
                    key={a}
                    aria-label={`Avatar ${a}`}
                    aria-pressed={avatar === a}
                    className={avatar === a ? "avatar-selected" : ""}
                    onClick={() => setAvatar(a)}
                  >
                    <ProfileAvatar avatar={a} small />
                    {avatar === a && <Check size={12} />}
                  </Button>
                ))}
              </fieldset>
              <Button variant="adventure" type="submit">
                <Plus />
                {editing ? "Save profile" : "Add profile"}
              </Button>
            </form>
          )}
        </div>
      )}
      {(panel === "pin" || panel === "change-pin") && (
        <form
          className="pin-form"
          onSubmit={(e) => {
            e.preventDefault();
            submitPin();
          }}
        >
          <div className="pin-dots" aria-label={`${pin.length} digits entered`}>
            {Array.from({ length: 6 }, (_, i) => (
              <span className={i < pin.length ? "filled" : ""} key={i} />
            ))}
          </div>
          <input
            className="pin-input"
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4,6}"
            maxLength={6}
            aria-label={
              panel === "pin"
                ? "Teacher PIN"
                : pinStep === "current"
                  ? "Current PIN"
                  : pinStep === "new"
                    ? "New PIN"
                    : "Confirm new PIN"
            }
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
              setError("");
            }}
            autoComplete="off"
            autoFocus
          />
          <div className="pin-pad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
              <Button
                type="button"
                key={n}
                variant="sky"
                onClick={() => {
                  setPin((p) => (p + n).slice(0, 6));
                  setError("");
                }}
              >
                {n}
              </Button>
            ))}
            <Button type="button" variant="ghost" onClick={() => setPin("")}>
              Clear
            </Button>
            <Button
              type="button"
              variant="sky"
              onClick={() => setPin((p) => (p + "0").slice(0, 6))}
            >
              0
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-label="Delete PIN digit"
              onClick={() => setPin((p) => p.slice(0, -1))}
            >
              <Delete />
            </Button>
          </div>
          <Button type="submit" variant="adventure" disabled={pin.length < 4}>
            <KeyRound />
            {panel === "pin"
              ? "Open teacher controls"
              : pinStep === "confirm"
                ? "Save new PIN"
                : "Continue"}
          </Button>
          <Button variant="link" type="button" onClick={() => setPanel("recovery")}>
            Forgot PIN?
          </Button>
        </form>
      )}
      {panel === "recovery" && (
        <div className="recovery-actions">
          <span className="convenience-note">
            Local convenience lock only — not account authentication.
          </span>
          <div>
            <Button variant="outline" onClick={() => setPanel(null)}>
              Keep settings
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                restoreApp(recoverSettings(app));
                setTeacherMode(false);
                onChanged();
                setPanel(null);
                notify("Settings and teacher PIN reset. All student progress was kept.");
              }}
            >
              Reset settings only
            </Button>
          </div>
        </div>
      )}
      {resetPanel && (
        <div className="reset-progress-panel">
          {panel === "reset-all" && (
            <Button
              variant="outline"
              onClick={() => {
                exportBackup(app);
                notify("Backup exported before reset.");
              }}
            >
              <Download />
              Export backup first
            </Button>
          )}
          {resetStep === 1 && (
            <label className="reset-word">
              Type RESET to confirm permanent deletion.
              <input
                aria-label="Type RESET"
                value={resetText}
                onChange={(e) => setResetText(e.target.value)}
                autoComplete="off"
              />
            </label>
          )}
          <div className="confirmation-actions">
            <Button variant="outline" onClick={() => setPanel(null)}>
              Keep progress
            </Button>
            <Button
              variant="destructive"
              disabled={!teacherMode || (resetStep === 1 && resetText !== "RESET")}
              onClick={reset}
            >
              {panel === "reset-all"
                ? resetStep === 0
                  ? "Continue to final confirmation"
                  : "Erase all app data"
                : panel === "reset-student"
                  ? "Reset current student"
                  : "Reset current difficulty"}
            </Button>
          </div>
        </div>
      )}
      {panel === "import" && (
        <div className="import-manager">
          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            aria-label="Choose backup JSON"
            className="sr-only"
            onChange={(e) => {
              void pickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Button variant="outline" onClick={() => inputRef.current?.click()}>
            <Upload />
            {imported ? "Choose a different backup" : "Choose backup JSON"}
          </Button>
          {imported && (
            <>
              <div className="import-summary">
                <strong>{filename}</strong>
                <span>
                  Schema version {imported.schemaVersion} · {imported.profiles.length} profiles
                </span>
                {legacyBackup && (
                  <span className="import-legacy">
                    Chapter 1-only backup: Chapter 1 progress loads as saved and Chapter 2 starts
                    empty for every student.
                  </span>
                )}
                <div className="import-profile-preview">
                  {imported.profiles.map((p) => (
                    <div key={p.id}>
                      <strong>{p.name}</strong>
                      <span>
                        Ch 1 ·{" "}
                        {difficulties
                          .map(
                            (d) =>
                              `${d.level}: ${Object.keys(p.progress[d.id].scores).length}/8 · ${totalStars(p.progress[d.id])}★`,
                          )
                          .join(" | ")}
                      </span>
                      <span>
                        Ch 2 ·{" "}
                        {difficulties
                          .map((d) => {
                            const ch2 = p.chapters?.ch2[d.id];
                            return `${d.level}: ${ch2 ? Object.keys(ch2.scores).length : 0}/8 · ${ch2 ? chapterTwoStars(ch2) : 0}★`;
                          })
                          .join(" | ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <fieldset className="import-method">
                <legend>Restore method</legend>
                <Button
                  variant={method === "merge" ? "adventure" : "outline"}
                  aria-pressed={method === "merge"}
                  onClick={() => setMethod("merge")}
                >
                  Merge profiles
                </Button>
                <Button
                  variant={method === "replace" ? "destructive" : "outline"}
                  aria-pressed={method === "replace"}
                  onClick={() => setMethod("replace")}
                >
                  Replace all data
                </Button>
              </fieldset>
              {method === "replace" ? (
                <p className="import-warning">
                  Replaces every current profile, progress, setting, and teacher PIN configuration
                  with this backup. Teacher Mode exits. Export first if you want to keep the current
                  classroom.
                </p>
              ) : (
                <>
                  <p className="import-note">
                    Existing settings and PIN are kept. New names are added. For each matching name,
                    choose whose Chapter 1 record to keep; Chapter 2 records are always combined,
                    keeping the higher score and any completed boss or Can-Do.
                  </p>
                  <div className="import-conflicts">
                    {imported.profiles
                      .filter((p) =>
                        app.profiles.some((old) => nameKey(old.name) === nameKey(p.name)),
                      )
                      .map((p) => (
                        <div key={p.id}>
                          <strong>{p.name}</strong>
                          <Button
                            variant={
                              choices[nameKey(p.name)] !== "imported" ? "adventure" : "outline"
                            }
                            size="sm"
                            onClick={() =>
                              setChoices((c) => ({ ...c, [nameKey(p.name)]: "existing" }))
                            }
                          >
                            Keep existing
                          </Button>
                          <Button
                            variant={
                              choices[nameKey(p.name)] === "imported" ? "adventure" : "outline"
                            }
                            size="sm"
                            onClick={() =>
                              setChoices((c) => ({ ...c, [nameKey(p.name)]: "imported" }))
                            }
                          >
                            Use imported
                          </Button>
                        </div>
                      ))}
                  </div>
                </>
              )}
              <div className="confirmation-actions">
                <Button variant="outline" onClick={() => setPanel(null)}>
                  Cancel
                </Button>
                <Button
                  variant={method === "replace" ? "destructive" : "adventure"}
                  onClick={restore}
                >
                  <Check />
                  {method === "replace" ? "Confirm replace all data" : "Confirm merge profiles"}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
      {error && (
        <p className="management-error" role="alert">
          {error}
        </p>
      )}
    </AcademyModal>
  );
}
