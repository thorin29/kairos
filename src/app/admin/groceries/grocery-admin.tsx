"use client";

import { Select } from "@/components/select";

import { useRef, useState, useTransition } from "react";
import { Card, SectionHeading } from "@/components/ui";
import { PlusIcon, TrashIcon, GroceryGlyph } from "@/components/icons";
import {
  addCatalogItem,
  addStore,
  deleteCatalogItem,
  deleteStore,
  renameCatalogItem,
  resyncCatalog,
  renameStore,
  setCatalogActive,
  setCatalogIcon,
  setCatalogIconLock,
  setCatalogStore,
  setStoreActive,
  setStoreIcon,
} from "@/lib/actions/groceries";
import type { AdminCatalogItem, AdminStore } from "@/lib/queries/groceries";
import {
  GROCERY_ICON_LIBRARY,
  STORE_ICON_LIBRARY,
  type IconLibraryEntry,
} from "@/lib/groceries/catalog";

/**
 * A brief green wash on a row to confirm a save landed — appears at once,
 * holds, then fades out over a second. Survives the revalidation re-render
 * because it lives on the (stable) row component, not the inputs.
 */
function useFlash(): [boolean, () => void] {
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = () => {
    setOn(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 1600);
  };
  return [on, flash];
}

const FLASH_CLASS = "bg-emerald-50";

export function GroceryAdmin({
  stores,
  catalog,
}: {
  stores: AdminStore[];
  catalog: AdminCatalogItem[];
}) {
  const [, startTransition] = useTransition();

  const [storeName, setStoreName] = useState("");
  const [storeIcon, setNewStoreIcon] = useState("🏬");

  const [itemName, setItemName] = useState("");
  const [itemIcon, setItemIcon] = useState("");
  const [itemStore, setItemStore] = useState<string>("");

  return (
    <div className="space-y-10">
      {/* Stores */}
      <Card className="p-5">
        <div className="mb-4 divide-y divide-hairline">
          {stores.map((s) => (
            <StoreRow key={s.id} store={s} startTransition={startTransition} />
          ))}
          {stores.length === 0 && (
            <p className="py-2 text-sm text-muted">No stores yet.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <IconField
            current={storeIcon}
            onPick={setNewStoreIcon}
            library={STORE_ICON_LIBRARY}
            big
          />
          <input
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            placeholder="New store (e.g. Costco)"
            className="h-10 min-w-[10rem] flex-1 rounded-full border border-hairline bg-ground/40 px-4 text-sm outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={() => {
              if (!storeName.trim()) return;
              startTransition(() => addStore(storeName, storeIcon));
              setStoreName("");
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-medium text-on-accent"
          >
            <PlusIcon className="h-4 w-4" />
            Add
          </button>
        </div>
      </Card>

      {/* Catalog */}
      <section>
        <SectionHeading>Catalog</SectionHeading>

        <button
          type="button"
          onClick={() => startTransition(() => { void resyncCatalog(); })}
          className="mb-4 rounded-full border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink shadow-sm transition-colors hover:border-accent hover:text-accent"
        >
          Re-sync catalog (merge duplicates &amp; refresh icons)
        </button>
        {catalog.some((c) => c.needsReview) && (
          <p className="mb-4 -mt-2 text-sm text-accent">
            {catalog.filter((c) => c.needsReview).length}{" "}
            {catalog.filter((c) => c.needsReview).length === 1 ? "icon" : "icons"} to review, marked below.
          </p>
        )}

        <Card className="mb-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <IconField current={itemIcon} onPick={setItemIcon} onClear={() => setItemIcon("")} />
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="New catalog item"
              className="h-10 min-w-[10rem] flex-1 rounded-full border border-hairline bg-ground/40 px-4 text-sm outline-none focus:border-accent"
            />
            <Select
              value={itemStore}
              onChange={(e) => setItemStore(e.target.value)}
              className="h-10 rounded-full border border-hairline bg-ground/40 px-3 text-sm outline-none focus:border-accent"
            >
              <option value="">No default store</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.icon.includes(":") ? s.name : `${s.icon} ${s.name}`}
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => {
                if (!itemName.trim()) return;
                startTransition(() =>
                  addCatalogItem({
                    name: itemName,
                    icon: itemIcon || undefined,
                    defaultStoreId: itemStore || null,
                  }),
                );
                setItemName("");
                setItemIcon("");
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-medium text-on-accent"
            >
              <PlusIcon className="h-4 w-4" />
              Add
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">
            Leave the icon blank and one is guessed from the name.
          </p>
        </Card>

        <Card className="divide-y divide-hairline">
          {catalog.length === 0 ? (
            <p className="p-5 text-sm text-muted">
              Empty — it fills in as people add things to the list.
            </p>
          ) : (
            catalog.map((item) => (
              <CatalogRow
                key={item.id}
                item={item}
                stores={stores}
                startTransition={startTransition}
              />
            ))
          )}
        </Card>
      </section>
    </div>
  );
}

function StoreRow({
  store,
  startTransition,
}: {
  store: AdminStore;
  startTransition: (fn: () => void) => void;
}) {
  const [taken, setTaken] = useState(false);
  const [flashed, flash] = useFlash();

  const saveName = (v: string) => {
    const next = v.trim();
    setTaken(false);
    if (!next || next === store.name) return;
    startTransition(async () => {
      const res = await renameStore(store.id, next);
      if (res.ok) flash();
      else if (res.reason === "duplicate") setTaken(true);
    });
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 rounded-lg px-1.5 py-2.5 transition-colors duration-700 ${
        flashed ? FLASH_CLASS : ""
      }`}
    >
      <IconField
        current={store.icon}
        onPick={(v) => {
          if (v && v !== store.icon) {
            startTransition(() => {
              setStoreIcon(store.id, v);
            });
            flash();
          }
        }}
        library={STORE_ICON_LIBRARY}
        big
      />
      <input
        defaultValue={store.name}
        key={`name-${store.name}`}
        aria-label="Store name"
        onBlur={(e) => saveName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className="h-9 min-w-[8rem] flex-1 rounded-lg border border-hairline bg-ground/40 px-3 text-sm font-medium outline-none focus:border-accent"
      />
      {taken && <span className="text-xs text-red-700">Name taken</span>}
      <span className="tabular text-xs text-muted">
        {store.itemCount > 0 ? `${store.itemCount} on list` : "empty"}
      </span>
      <button
        type="button"
        onClick={() => startTransition(() => setStoreActive(store.id, !store.isActive))}
        className={`rounded-full border px-3 py-1 text-xs font-medium ${
          store.isActive
            ? "border-accent text-accent"
            : "border-hairline bg-surface text-muted"
        }`}
      >
        {store.isActive ? "Active" : "Hidden"}
      </button>
      <button
        type="button"
        disabled={store.itemCount > 0}
        title={
          store.itemCount > 0
            ? "Clear this store's list before deleting"
            : "Delete store"
        }
        onClick={() => {
          if (confirm(`Delete the store “${store.name}”?`)) {
            startTransition(() => deleteStore(store.id));
          }
        }}
        aria-label="Delete store"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:text-red-700 disabled:opacity-30 disabled:hover:text-muted"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

function IconField({
  current,
  onPick,
  onClear,
  library = GROCERY_ICON_LIBRARY,
  big = false,
}: {
  current: string;
  onPick: (icon: string) => void;
  onClear?: () => void;
  library?: IconLibraryEntry[];
  big?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Choose icon"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-12 items-center justify-center rounded-lg border border-hairline bg-ground/40 outline-none focus:border-accent"
      >
        {current ? (
          <GroceryGlyph icon={current} className="h-6 w-6" emojiClassName="text-lg" />
        ) : (
          <PlusIcon className="h-4 w-4 text-muted" />
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
          <div className={`absolute left-0 top-11 z-20 ${big ? "w-80" : "w-64"} rounded-xl border border-hairline bg-surface p-2 shadow-lg`}>
            {(() => {
              const q = typed.trim().toLowerCase();
              const looksEmoji = q.length > 0 && !/[a-z]/i.test(typed);
              const results =
                q && !looksEmoji
                  ? library.filter((e) => e.keywords.includes(q))
                  : library;
              return (
                <>
                  <input
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder="Search icons (or paste emoji)\u2026"
                    aria-label="Search icons"
                    autoFocus
                    className="mb-2 h-8 w-full rounded-lg border border-hairline bg-ground/40 px-2 text-sm outline-none focus:border-accent"
                  />
                  {looksEmoji && (
                    <button
                      type="button"
                      onClick={() => {
                        onPick(typed.trim());
                        setTyped("");
                        setOpen(false);
                      }}
                      className="mb-2 flex w-full items-center gap-2 rounded-lg border border-hairline px-2 py-1 text-sm hover:bg-ground/60"
                    >
                      <GroceryGlyph icon={typed.trim()} className="h-5 w-5" emojiClassName="text-base" />
                      <span>Use this emoji</span>
                    </button>
                  )}
                  <div className={`grid gap-1 overflow-y-auto ${big ? "max-h-80 grid-cols-4" : "max-h-56 grid-cols-8"}`}>
                    {results.map((e) => (
                      <button
                        key={e.icon}
                        type="button"
                        aria-label={e.keywords}
                        title={e.keywords}
                        onClick={() => {
                          onPick(e.icon);
                          setTyped("");
                          setOpen(false);
                        }}
                        className={`flex items-center justify-center rounded hover:bg-ground/60 ${big ? "h-16 w-16" : "h-7 w-7"}`}
                      >
                        <GroceryGlyph
                          icon={e.icon}
                          className={big ? "h-12 w-12" : "h-5 w-5"}
                          emojiClassName={big ? "text-3xl" : "text-base"}
                        />
                      </button>
                    ))}
                    {results.length === 0 && (
                      <p className="col-span-8 py-3 text-center text-xs text-muted">
                        No icons match. Paste an emoji above to use it.
                      </p>
                    )}
                  </div>
                </>
              );
            })()}
            {onClear && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setOpen(false);
                }}
                className="mt-2 w-full rounded-lg border border-hairline px-3 py-1 text-xs text-muted hover:bg-ground/60"
              >
                Clear (guess from name)
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function CatalogRow({
  item,
  stores,
  startTransition,
}: {
  item: AdminCatalogItem;
  stores: AdminStore[];
  startTransition: (fn: () => void) => void;
}) {
  const [taken, setTaken] = useState(false);
  const [flashed, flash] = useFlash();

  const saveName = (v: string) => {
    const next = v.trim();
    setTaken(false);
    if (!next || next === item.name) return;
    startTransition(async () => {
      const res = await renameCatalogItem(item.id, next);
      if (res.ok) flash();
      else if (res.reason === "duplicate") setTaken(true);
    });
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 p-3 transition-colors duration-700 ${
        flashed ? FLASH_CLASS : item.isActive ? "" : "opacity-50"
      }`}
    >
      <div className="flex items-center gap-1">
        <IconField
          current={item.icon}
          onPick={(ic) => {
            if (ic !== item.icon) {
              startTransition(() => setCatalogIcon(item.id, ic));
              flash();
            }
          }}
        />
        {item.needsReview && (
          <button
            type="button"
            aria-label="Confirm this icon"
            title="Auto-guessed from a multi-word name. Click to confirm it, or pick a different icon."
            onClick={() => {
              startTransition(() => setCatalogIconLock(item.id, true));
              flash();
            }}
            className="flex h-9 items-center rounded-lg border border-accent/60 bg-accent/10 px-2 text-xs font-medium text-accent"
          >
            Review
          </button>
        )}
      </div>
      <div className="min-w-[8rem] flex-1">
        <input
          defaultValue={item.name}
          key={`name-${item.name}`}
          aria-label="Item name"
          onBlur={(e) => saveName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="h-9 w-full rounded-lg border border-hairline bg-ground/40 px-3 text-sm font-medium outline-none focus:border-accent"
        />
        <p className="tabular mt-0.5 text-xs text-muted">
          used {item.useCount}×{taken && " · name taken"}
        </p>
      </div>
      <Select
        value={item.defaultStoreId ?? ""}
        onChange={(e) => {
          startTransition(() => setCatalogStore(item.id, e.target.value || null));
          flash();
        }}
        aria-label="Default store"
        className="h-9 rounded-lg border border-hairline bg-ground/40 px-2 text-xs outline-none focus:border-accent"
      >
        <option value="">No store</option>
        {stores.map((s) => (
          <option key={s.id} value={s.id}>
            {s.icon.includes(":") ? s.name : `${s.icon} ${s.name}`}
          </option>
        ))}
      </Select>
      <button
        type="button"
        onClick={() => startTransition(() => setCatalogActive(item.id, !item.isActive))}
        className={`rounded-full border px-3 py-1 text-xs font-medium ${
          item.isActive
            ? "border-hairline bg-surface text-muted hover:border-accent"
            : "border-accent text-accent"
        }`}
      >
        {item.isActive ? "Hide" : "Show"}
      </button>
      <button
        type="button"
        onClick={() => {
          if (confirm(`Delete “${item.name}” from the catalog?`)) {
            startTransition(() => deleteCatalogItem(item.id));
          }
        }}
        aria-label="Delete item"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:text-red-700"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
