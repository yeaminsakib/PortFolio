export function AdminPageTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export const tableCls = "w-full text-left text-sm";
export const thCls = "border-b border-line px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.14em] text-subtle";
export const tdCls = "border-b border-line px-4 py-3 align-middle";
