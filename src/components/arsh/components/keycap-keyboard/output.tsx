export function TypedOutput({
  text,
  placeholder,
  idle,
}: {
  text: string;
  placeholder: string;
  idle: boolean;
}) {
  const caret = (
    <span
      aria-hidden
      className={`inline-block h-[21.6px] w-0.5 translate-y-[3px] bg-[var(--kk-accent)] ${
        idle
          ? "animate-[kk-blink_1.06s_step-end_infinite] motion-reduce:animate-none"
          : ""
      }`}
    />
  );
  return (
    <div
      role="textbox"
      aria-readonly="true"
      aria-label="Typed text"
      aria-multiline="true"
      tabIndex={0}
      className="flex h-14 flex-col-reverse overflow-hidden text-center text-xl leading-[26px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--kk-accent)]"
    >
      <p className="whitespace-pre-wrap break-words">
        {text ? (
          <>
            <bdi>
              {[...text].map((c, i) => (
                <span
                  key={i}
                  className="animate-[kk-char_140ms_ease-out] motion-reduce:animate-none"
                >
                  {c}
                </span>
              ))}
            </bdi>
            <span className="ms-0.5">{caret}</span>
          </>
        ) : (
          <>
            {caret}
            <span className="ms-[3px] text-muted">{placeholder}</span>
          </>
        )}
      </p>
      <style>{`@keyframes kk-char{from{opacity:0}}@keyframes kk-blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}
