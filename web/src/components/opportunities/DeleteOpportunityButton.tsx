"use client";

import { useActionState, useRef, useState, startTransition } from "react";
import type { DeleteOpportunityState } from "@/app/opportunities/actions";

const initialState: DeleteOpportunityState = {
  error: null,
};

interface DeleteOpportunityButtonProps {
  action: (
    prevState: DeleteOpportunityState,
    formData: FormData
  ) => Promise<DeleteOpportunityState>;
  itemLabel?: string;
}

export function DeleteOpportunityButton({
  action,
  itemLabel,
}: DeleteOpportunityButtonProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [isConfirming, setIsConfirming] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  const deleteAriaLabel = itemLabel ? `Delete ${itemLabel}` : "Delete opportunity";

  function handleCancel() {
    setIsConfirming(false);
    // Return focus to the Delete button after cancelling via keyboard or click.
    requestAnimationFrame(() => deleteButtonRef.current?.focus());
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      handleCancel();
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {isConfirming ? (
        <div
          role="group"
          aria-label={`Confirm deleting ${itemLabel ?? "this opportunity"}`}
          onKeyDown={handleKeyDown}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="text-xs font-medium text-red-700">
            Delete this opportunity?
          </span>
          <form onSubmit={handleSubmit}>
            <button
              type="submit"
              disabled={isPending}
              autoFocus
              className="inline-flex min-h-11 items-center rounded-lg bg-red-700 px-3 py-2 text-xs font-medium text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Deleting..." : "Confirm delete"}
            </button>
          </form>
          <button
            type="button"
            disabled={isPending}
            onClick={handleCancel}
            className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          ref={deleteButtonRef}
          type="button"
          disabled={isPending}
          aria-label={deleteAriaLabel}
          onClick={() => setIsConfirming(true)}
          className="inline-flex min-h-11 items-center rounded-lg border border-red-300 bg-white px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Delete
        </button>
      )}
      {state.error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {state.error}
        </p>
      )}
    </div>
  );
}
