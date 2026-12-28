"use client";

import { useActionState, startTransition } from "react";
import type { DeleteOpportunityState } from "@/app/opportunities/actions";

const initialState: DeleteOpportunityState = {
  error: null,
};

interface DeleteOpportunityButtonProps {
  action: (
    prevState: DeleteOpportunityState,
    formData: FormData
  ) => Promise<DeleteOpportunityState>;
}

export function DeleteOpportunityButton({
  action,
}: DeleteOpportunityButtonProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const confirmed = window.confirm(
      "Are you sure you want to delete this opportunity? This action cannot be undone."
    );
    if (!confirmed) {
      return;
    }
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <form onSubmit={handleSubmit}>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Deleting..." : "Delete"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {state.error}
        </p>
      )}
    </div>
  );
}
