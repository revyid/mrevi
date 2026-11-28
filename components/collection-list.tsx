"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SearchInput } from "@/components/ui/search";
import { Chip } from "@/components/ui/chip";
import { ListRow } from "@/components/ui/list-row";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PAGE_SIZE = 12;

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  href?: string;
  image?: string;
  category?: string;
}

export interface JourneyItem {
  id: string;
  company: string;
  description?: string;
  period?: string;
  role?: string;
}

export interface ToolItem {
  id: string;
  name: string;
  category?: string;
  href?: string;
  icon?: string;
}

export interface BlogItem {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  date?: string;
  read_time?: string;
  category?: string;
}

interface FilterFrameProps<T> {
  items: T[];
  getSearchText: (item: T) => string;
  getCategory?: (item: T) => string | undefined;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyDescription: string;
  allLabel?: string;
  resetLabel?: string;
  renderList: (pageItems: T[]) => React.ReactNode;
}

function CollectionFilterFrame<T>({
  items,
  getSearchText,
  getCategory,
  searchPlaceholder,
  emptyTitle,
  emptyDescription,
  allLabel = "All",
  resetLabel = "Clear filters",
  renderList,
}: FilterFrameProps<T>) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string>("");
  const [page, setPage] = React.useState(1);

  const categories = React.useMemo(() => {
    if (!getCategory) return [];
    const set = new Set<string>();
    items.forEach((item) => {
      const cat = getCategory(item)?.trim();
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [items, getCategory]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category && getCategory && getCategory(item)?.trim() !== category) {
        return false;
      }
      if (q && !getSearchText(item).toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, query, category, getCategory, getSearchText]);

  React.useEffect(() => {
    setPage(1);
  }, [query, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasFilters = Boolean(query.trim() || category);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <SearchInput
          value={query}
          onValueChange={setQuery}
          placeholder={searchPlaceholder}
        />

        {categories.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            <Chip pressed={category === ""} onClick={() => setCategory("")}>
              {allLabel}
            </Chip>
            {categories.map((cat) => (
              <Chip
                key={cat}
                pressed={category === cat}
                onClick={() => setCategory(category === cat ? "" : cat)}
              >
                {cat}
              </Chip>
            ))}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={
            <>
              {emptyTitle}
              <em>.</em>
            </>
          }
          description={emptyDescription}
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
              >
                {resetLabel}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div key={`${query}-${category}-${safePage}`}>{renderList(pageItems)}</div>
          {filtered.length > PAGE_SIZE ? (
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onPageChange={(next) => {
                setPage(next);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="pt-4"
            />
          ) : null}
        </>
      )}
    </div>
  );
}

export function ProjectsCollection({
  items,
  searchPlaceholder = "Search projects...",
}: {
  items: ProjectItem[];
  searchPlaceholder?: string;
}) {
  return (
    <CollectionFilterFrame
      items={items}
      getSearchText={(p) => `${p.title} ${p.subtitle ?? ""} ${p.category ?? ""}`}
      getCategory={(p) => p.category}
      searchPlaceholder={searchPlaceholder}
      emptyTitle="Nothing here yet"
      emptyDescription="No projects match your current search or filter."
      renderList={(pageItems) => (
        <div className="border-t border-border">
          {pageItems.map((p) => {
            const content = (
              <ListRow>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.title}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-sans text-base font-medium text-foreground">
                      {p.title}
                    </h3>
                    {p.subtitle ? (
                      <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                        {p.subtitle}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {p.category ? <Badge className="hidden sm:inline-flex">{p.category}</Badge> : null}
                  <ArrowUpRight className="size-4 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:translate-x-1 group-hover/row:text-foreground" />
                </div>
              </ListRow>
            );

            return p.href ? (
              <a
                key={p.id}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block outline-none"
              >
                {content}
              </a>
            ) : (
              <div key={p.id}>{content}</div>
            );
          })}
        </div>
      )}
    />
  );
}

export function JourneyCollection({
  items,
  searchPlaceholder = "Search journey...",
}: {
  items: JourneyItem[];
  searchPlaceholder?: string;
}) {
  return (
    <CollectionFilterFrame
      items={items}
      getSearchText={(e) => `${e.company} ${e.role ?? ""} ${e.description ?? ""} ${e.period ?? ""}`}
      searchPlaceholder={searchPlaceholder}
      emptyTitle="Nothing here yet"
      emptyDescription="No journey entries match your search."
      renderList={(pageItems) => (
        <div className="border-t border-border">
          {pageItems.map((e) => (
            <ListRow key={e.id} interactive={false} className="flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-6">
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-sans text-base font-medium text-foreground">{e.company}</h3>
                {e.description ? (
                  <p className="max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
                    {e.description}
                  </p>
                ) : null}
              </div>
              {e.period ? (
                <span className="shrink-0 text-xs text-subtle tabular-nums">{e.period}</span>
              ) : null}
            </ListRow>
          ))}
        </div>
      )}
    />
  );
}

export function ToolsCollection({
  items,
  searchPlaceholder = "Search tools...",
}: {
  items: ToolItem[];
  searchPlaceholder?: string;
}) {
  return (
    <CollectionFilterFrame
      items={items}
      getSearchText={(t) => `${t.name} ${t.category ?? ""}`}
      getCategory={(t) => t.category}
      searchPlaceholder={searchPlaceholder}
      emptyTitle="Nothing here yet"
      emptyDescription="No tools match your current search or category."
      renderList={(pageItems) => (
        <div className="border-t border-border">
          {pageItems.map((tool) => {
            const content = (
              <ListRow>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    {tool.icon ? (
                      <img
                        src={tool.icon}
                        alt={tool.name}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-sans text-base font-medium text-foreground">
                      {tool.name}
                    </h3>
                    {tool.category ? (
                      <p className="text-xs text-subtle">{tool.category}</p>
                    ) : null}
                  </div>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:translate-x-1 group-hover/row:text-foreground" />
              </ListRow>
            );

            return tool.href ? (
              <a
                key={tool.id}
                href={tool.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block outline-none"
              >
                {content}
              </a>
            ) : (
              <div key={tool.id}>{content}</div>
            );
          })}
        </div>
      )}
    />
  );
}

export function BlogCollection({
  items,
  searchPlaceholder = "Search thoughts...",
}: {
  items: BlogItem[];
  searchPlaceholder?: string;
}) {
  return (
    <CollectionFilterFrame
      items={items}
      getSearchText={(p) => `${p.title} ${p.excerpt ?? ""} ${p.category ?? ""}`}
      getCategory={(p) => p.category}
      searchPlaceholder={searchPlaceholder}
      emptyTitle="Nothing here yet"
      emptyDescription="No posts match your current search."
      renderList={(pageItems) => (
        <div className="border-t border-border">
          {pageItems.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}` as never} className="block outline-none">
              <ListRow className="items-start sm:items-center">
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-sans text-base font-medium text-foreground">
                    {post.title}
                  </h3>
                  {post.excerpt ? (
                    <p className="line-clamp-2 max-w-[58ch] text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                  ) : null}
                  <p className="pt-0.5 text-xs text-subtle tabular-nums sm:hidden">
                    {[post.date, post.read_time].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <div className="hidden text-right sm:block">
                    {post.date ? (
                      <p className="text-xs text-foreground tabular-nums">{post.date}</p>
                    ) : null}
                    {post.read_time ? (
                      <p className="mt-0.5 text-xs text-subtle">{post.read_time}</p>
                    ) : null}
                  </div>
                  <ArrowUpRight className="size-4 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:translate-x-1 group-hover/row:text-foreground" />
                </div>
              </ListRow>
            </Link>
          ))}
        </div>
      )}
    />
  );
}
