"use client";

type FormProps = Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> & {
  onSubmit: () => void;
  busy?: boolean;
};

export function Form({ onSubmit, busy = false, children, ...props }: FormProps) {
  return (
    <form
      noValidate
      {...props}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!busy) onSubmit();
      }}
    >
      {children}
    </form>
  );
}
