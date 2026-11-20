"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, X } from "lucide-react";

import {
  createOpportunity,
  type OpportunityFormState,
} from "@/lib/opportunities/actions";
import {
  departments,
  opportunityTags,
  type Department,
} from "@/lib/opportunity-types";

export function OpportunityForm({
  onClose,
  contributorName,
}: {
  onClose: () => void;
  /** Display name of the signed-in account, shown so attribution is clear. */
  contributorName?: string;
}) {
  const [state, formAction, pending] = useActionState<OpportunityFormState, FormData>(
    createOpportunity,
    null,
  );

  const [selectedDepartments, setSelectedDepartments] = useState<Set<Department>>(
    new Set(),
  );
  const [tags, setTags] = useState<string[]>([]);
  const [departmentMenuOpen, setDepartmentMenuOpen] = useState(false);
  const departmentMenuRef = useRef<HTMLDivElement>(null);
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const tagMenuRef = useRef<HTMLDivElement>(null);

  // Close the department dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!departmentMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        departmentMenuRef.current &&
        !departmentMenuRef.current.contains(event.target as Node)
      ) {
        setDepartmentMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDepartmentMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [departmentMenuOpen]);

  // Close the tag dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!tagMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (tagMenuRef.current && !tagMenuRef.current.contains(event.target as Node)) {
        setTagMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setTagMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [tagMenuOpen]);

  function toggleDepartment(department: Department) {
    const next = new Set(selectedDepartments);
    if (next.has(department)) next.delete(department);
    else next.add(department);
    setSelectedDepartments(next);
  }

  function removeTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  function toggleTag(tag: string) {
    if (tags.includes(tag)) {
      setTags(tags.filter((t) => t !== tag));
      return;
    }
    if (tags.length >= 5) return;
    setTags([...tags, tag]);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-text/20 p-0 sm:items-center sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="opportunity-form-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-border bg-surface p-6 shadow-card sm:rounded-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-secondary">
              Give it a boost
            </p>
            <h2 id="opportunity-form-title" className="mt-1 text-2xl font-bold text-text">
              Share an opportunity
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              Help someone in the IISER Bhopal community find their next step.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-text-muted transition-[background-color,color] duration-150 ease-out hover:bg-surface-2 hover:text-text"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {state?.ok ? (
          <div className="mt-8 rounded-xl border border-status-open bg-status-open-soft p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-status-open" aria-hidden />
            <h3 className="mt-3 text-lg font-semibold text-text">Thanks for sharing!</h3>
            <p className="mt-1 text-sm text-text-muted">{state.message}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-on-primary transition-[background-color,opacity] duration-150 ease-out hover:bg-primary-hover"
            >
              Back to opportunities
            </button>
          </div>
        ) : (
          <form action={formAction} className="mt-7 space-y-5">
            {/* Hidden inputs so every selected department is submitted. */}
            {Array.from(selectedDepartments).map((department) => (
              <input
                key={department}
                type="hidden"
                name="department"
                value={department}
              />
            ))}
            {/* Selected tags are submitted as a comma-separated list. */}
            <input type="hidden" name="tags" value={tags.join(",")} />

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-text">
                Opportunity title
                <input
                  name="title"
                  required
                  minLength={5}
                  maxLength={160}
                  placeholder="e.g. Summer research assistant"
                  className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary"
                />
              </label>
              <label className="block text-sm font-medium text-text">
                Organization
                <input
                  name="organization"
                  required
                  minLength={2}
                  maxLength={120}
                  placeholder="Lab, company, or organizer"
                  className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary"
                />
              </label>
            </div>

            <p className="rounded-lg bg-surface-2 px-3 py-2.5 text-xs leading-relaxed text-text-muted">
              {contributorName ? (
                <>
                  Posting as{" "}
                  <span className="font-medium text-text">{contributorName}</span>
                  . Upvotes count towards your account.
                </>
              ) : (
                "Posts are credited to your SDC account."
              )}
            </p>

            <label className="flex items-start gap-3 rounded-lg border border-border px-3 py-2.5 text-sm text-text">
              <input
                type="checkbox"
                name="is_anonymous"
                className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
              />
              <span>
                <span className="font-medium">Post anonymously</span>
                <span className="mt-0.5 block text-xs font-normal leading-relaxed text-text-muted">
                  Your name stays off the board, but the post is still linked to
                  your account for upvote stats.
                </span>
              </span>
            </label>

            <div className="space-y-2">
              <label
                htmlFor="department-select"
                className="block text-sm font-medium text-text"
              >
                Department{" "}
                <span className="font-normal text-text-muted">· select all that apply</span>
              </label>
              <div className="relative" ref={departmentMenuRef}>
                <button
                  id="department-select"
                  type="button"
                  onClick={() => setDepartmentMenuOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={departmentMenuOpen}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-left text-sm transition-[border-color] duration-150 ease-out hover:border-primary focus:border-primary"
                >
                  <span
                    className={
                      selectedDepartments.size > 0
                        ? "text-text"
                        : "text-text-muted"
                    }
                  >
                    {selectedDepartments.size === 0
                      ? "Select departments"
                      : `${selectedDepartments.size} department${
                          selectedDepartments.size === 1 ? "" : "s"
                        } selected`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${
                      departmentMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>

                {departmentMenuOpen ? (
                  <div
                    role="listbox"
                    aria-multiselectable="true"
                    aria-label="Departments"
                    className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-card"
                  >
                    {departments.map((department) => {
                      const active = selectedDepartments.has(department);
                      return (
                        <label
                          key={department}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm text-text transition-[background-color] duration-150 ease-out hover:bg-surface-2"
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => toggleDepartment(department)}
                            className="h-4 w-4 rounded border-border text-primary-text focus:ring-primary"
                          />
                          {department}
                        </label>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {selectedDepartments.size > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {Array.from(selectedDepartments).map((department) => (
                    <span
                      key={department}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-text"
                    >
                      {department}
                      <button
                        type="button"
                        onClick={() => toggleDepartment(department)}
                        aria-label={`Remove ${department}`}
                        className="rounded-full p-0.5 text-primary-text hover:bg-primary-soft hover:opacity-90"
                      >
                        <X className="h-3 w-3" aria-hidden />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="tag-select"
                className="block text-sm font-medium text-text"
              >
                Application deadline{" "}
                <span className="font-normal text-text-muted">· optional</span>
              </label>
              <input
                name="deadline"
                type="date"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary sm:max-w-xs"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="tag-select"
                className="block text-sm font-medium text-text"
              >
                Tags{" "}
                <span className="font-normal text-text-muted">· select all that apply</span>
              </label>
              <div className="relative" ref={tagMenuRef}>
                <button
                  id="tag-select"
                  type="button"
                  onClick={() => setTagMenuOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={tagMenuOpen}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-left text-sm transition-[border-color] duration-150 ease-out hover:border-primary focus:border-primary"
                >
                  <span className={tags.length > 0 ? "text-text" : "text-text-muted"}>
                    {tags.length === 0
                      ? "Select tags"
                      : `${tags.length} tag${tags.length === 1 ? "" : "s"} selected`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${
                      tagMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>

                {tagMenuOpen ? (
                  <div
                    role="listbox"
                    aria-multiselectable="true"
                    aria-label="Tags"
                    className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-card"
                  >
                    {opportunityTags.map((tag) => {
                      const active = tags.includes(tag);
                      return (
                        <label
                          key={tag}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm text-text transition-[background-color] duration-150 ease-out hover:bg-surface-2"
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => toggleTag(tag)}
                            className="h-4 w-4 rounded border-border text-primary-text focus:ring-primary"
                          />
                          {tag}
                        </label>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {tags.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-text"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="rounded-full p-0.5 text-primary-text hover:bg-primary-soft hover:opacity-90"
                      >
                        <X className="h-3 w-3" aria-hidden />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              <p className="text-xs text-text-muted">Choose up to 5 tags.</p>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-text">
                What should applicants know?
              </label>
              <textarea
                name="description"
                required
                minLength={20}
                maxLength={2000}
                rows={4}
                placeholder="Share the role, who can apply, and any details that will help students decide."
                className="mt-1.5 w-full resize-y rounded-lg border border-border bg-surface px-3 py-2.5 text-sm leading-relaxed text-text placeholder:text-text-muted focus:border-primary"
              />
            </div>

            <label className="block text-sm font-medium text-text">
              Application link
              <input
                name="application_url"
                type="url"
                required
                placeholder="https://"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary"
              />
            </label>

            {state && !state.ok ? (
              <p role="alert" className="rounded-lg bg-status-cancelled-soft px-4 py-3 text-sm text-status-cancelled">
                {state.message}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text-muted transition-[background-color] duration-150 ease-out hover:bg-surface-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-[background-color,opacity] duration-150 ease-out hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60"
              >
                {pending ? "Sharing…" : "Share opportunity"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
