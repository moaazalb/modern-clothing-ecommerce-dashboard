import type { ReactElement, ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

/**
 * Title, short description and optional actions at the top of a dashboard page.
 *
 * @param props - Component props.
 * @returns The page header.
 */
export function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps): ReactElement {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4B3621] sm:text-3xl">
          {title}
        </h1>

        {description && (
          <p className="mt-1 text-sm text-[#806B56]">{description}</p>
        )}
      </div>

      {actions}
    </header>
  );
}