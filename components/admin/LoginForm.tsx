'use client';

import { useActionState } from 'react';
import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import { loginAction, type LoginState } from '@/actions/auth';

const INITIAL_STATE: LoginState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);

  return (
    <form action={formAction} noValidate className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}

      <div>
        <label htmlFor="login-email" className="field-label">
          Correo electrónico
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email ?? ''}
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? 'login-email-error' : undefined}
          className="field-input"
        />
        {state.fieldErrors?.email && (
          <p id="login-email-error" role="alert" className="field-error">
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className="field-label">
          Contraseña
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={state.fieldErrors?.password ? 'login-password-error' : undefined}
          className="field-input"
        />
        {state.fieldErrors?.password && (
          <p id="login-password-error" role="alert" className="field-error">
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      {state.error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{state.error}</p>
        </div>
      )}

      <button type="submit" disabled={isPending} className="btn-primary btn-lg w-full">
        {isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Ingresando…
          </>
        ) : (
          <>
            <LogIn className="h-5 w-5" aria-hidden="true" />
            Ingresar al panel
          </>
        )}
      </button>
    </form>
  );
}
