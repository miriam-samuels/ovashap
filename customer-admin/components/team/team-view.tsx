"use client";

import { Check } from "@phosphor-icons/react";
import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleSearch, ConsoleTabs, DataTable, StackCell, TableCard, Toolbar, ToolbarSpacer } from "@/components/ui/console-table";
import { EmptyResults } from "@/components/ui/empty-results";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { DEACTIVATE_REASONS, initialsOf, PERMISSION_GROUPS, ROLE_DESCRIPTIONS, ROLE_LABELS, ROLES, TEAM, type Role, type TeamMember } from "@/content/team";
import { isEmail } from "@/content/auth";
import { usePendingAction } from "@/hooks/use-pending-action";

type Status = TeamMember["status"];
type Done = (title: string, description?: string) => void;
const roleOptions = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role], description: ROLE_DESCRIPTIONS[role] }));

export function TeamView({ tab }: { tab: "members" | "roles" }) {
  const [team, setTeam] = useState<TeamMember[]>([...TEAM]);
  const [status, setStatus] = useState<Status>("Active");
  const [query, setQuery] = useState("");
  const [inviting, setInviting] = useState(false);
  const [changing, setChanging] = useState<TeamMember | null>(null);
  const [deactivating, setDeactivating] = useState<TeamMember | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const done: Done = (title, description) => setToast({ title, description });
  const supers = team.filter((member) => member.role === "super" && member.status === "Active");
  const lastSuper = (member: TeamMember) => member.role === "super" && supers.length === 1;
  const update = (id: string, patch: Partial<TeamMember>) => setTeam((list) => list.map((member) => (member.id === id ? { ...member, ...patch } : member)));
  const q = query.trim().toLowerCase();
  const rows = team.filter((member) => member.status === status && (!q || `${member.name} ${member.email}`.toLowerCase().includes(q)));

  return (
    <>
      <TableCard>
        <ConsoleTabs
          label="Team & roles"
          value={tab}
          tabs={[
            { value: "members", label: "Members", href: ROUTES.team() },
            { value: "roles", label: "Roles & permissions", href: ROUTES.team("roles") },
          ]}
        />
        {tab === "members" ? (
          <>
            <Toolbar>
              <ConsoleTabs
                label="Member status"
                className="border-b-0 px-0"
                tabs={(["Active", "Invited", "Deactivated"] as const).map((value) => ({ value, label: value, count: team.filter((m) => m.status === value).length }))}
                value={status}
                onChange={setStatus}
              />
              <ToolbarSpacer />
              <ConsoleSearch value={query} onChange={setQuery} placeholder="Search name or email" className="@xl:w-64" />
              <ConsoleButton onClick={() => setInviting(true)}>Invite team member</ConsoleButton>
            </Toolbar>
            <DataTable
              rows={rows}
              rowKey={(m) => m.id}
              template="minmax(--spacing(64),2fr)_minmax(--spacing(28),0.9fr)_minmax(--spacing(28),0.9fr)_minmax(--spacing(36),1fr)"
              minWidth="min-w-190"
              columns={[
                {
                  header: "Name",
                  cell: (m) => (
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pink-faint text-caption-main font-semibold text-text-inverse">{initialsOf(m.name)}</span>
                      <StackCell title={m.name} caption={m.email} />
                    </span>
                  ),
                },
                { header: "Role", cell: (m) => ROLE_LABELS[m.role] },
                { header: "2-step sign-in", cell: (m) => <Status tone={m.twoStep ? "success" : "warning"}>{m.twoStep ? "On" : "Not set up"}</Status> },
                { header: status === "Invited" ? "Invited" : "Last active", cell: (m) => <span className="text-caption-xs text-text-sub">{m.lastActive}</span> },
              ]}
              actions={[
                { label: "Change role", when: (m) => m.status === "Active", onSelect: (m) => setChanging(m) },
                { label: "Deactivate", tone: "danger", when: (m) => m.status === "Active", onSelect: (m) => setDeactivating(m) },
                {
                  label: "Resend invite",
                  when: (m) => m.status === "Invited",
                  onSelect: (m) => done("Invite sent again", `A new link went to ${m.email}. It works for 72 hours.`),
                },
                {
                  label: "Cancel invite",
                  tone: "danger",
                  when: (m) => m.status === "Invited",
                  onSelect: (m) => {
                    setTeam((list) => list.filter((member) => member.id !== m.id));
                    done("Invite cancelled", `${m.name} can’t use the link any more.`);
                  },
                },
                {
                  label: "Reactivate",
                  when: (m) => m.status === "Deactivated",
                  onSelect: (m) => {
                    update(m.id, { status: "Active" });
                    done(`${m.name} reactivated`, "They can sign in again.");
                  },
                },
              ]}
              empty={
                <EmptyResults title={`No ${status.toLowerCase()} members`}>
                  {status === "Invited" ? "Invitations you send show here until they are accepted." : "Try a different search."}
                </EmptyResults>
              }
            />
          </>
        ) : (
          <div className="flex flex-col gap-4 p-3">
            <div className="grid gap-4 @3xl:grid-cols-2 @6xl:grid-cols-4">
              {ROLES.map((role) => (
                <ConsoleCard key={role} className="gap-1">
                  <p className="text-card-title font-bold text-text-strong">{ROLE_LABELS[role]}</p>
                  <p className="text-caption-xs text-text-sub">{team.filter((m) => m.role === role && m.status === "Active").length} active</p>
                  <p className="pt-2 text-paragraph-xs text-text-sub">{ROLE_DESCRIPTIONS[role]}</p>
                </ConsoleCard>
              ))}
            </div>
            <div className="overflow-x-auto rounded-card border border-stroke-soft">
              <table className="w-full min-w-180 border-collapse text-paragraph-xs">
                <thead>
                  <tr className="text-left text-caption-xs text-text-sub">
                    <th scope="col" className="px-5 py-3 font-normal">
                      Permission
                    </th>
                    {ROLES.map((role) => (
                      <th key={role} scope="col" className="w-32 px-3 py-3 text-center font-normal">
                        {ROLE_LABELS[role]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PERMISSION_GROUPS.map((group) => (
                    <PermissionGroup key={group.group} group={group} />
                  ))}
                </tbody>
              </table>
              <p className="px-5 py-4 text-caption-xs text-text-sub">Roles are fixed. A person has one role; change it from the Members tab.</p>
            </div>
          </div>
        )}
      </TableCard>

      {inviting ? (
        <InviteDialog
          team={team}
          onCancel={() => setInviting(false)}
          onInvite={(member) => {
            setTeam((list) => [...list, member]);
            setInviting(false);
            setStatus("Invited");
            done("Invite sent", `${member.name} has 72 hours to set up their account.`);
          }}
        />
      ) : null}
      {changing ? (
        <ChangeRoleDialog
          member={changing}
          last={lastSuper(changing)}
          onCancel={() => setChanging(null)}
          onChanged={(role) => {
            update(changing.id, { role });
            setChanging(null);
            done("Role changed", `${changing.name} is now ${ROLE_LABELS[role]}.`);
          }}
        />
      ) : null}
      {deactivating ? (
        <DeactivateDialog
          member={deactivating}
          last={lastSuper(deactivating)}
          onCancel={() => setDeactivating(null)}
          onDeactivated={() => {
            update(deactivating.id, { status: "Deactivated" });
            setDeactivating(null);
            done(`${deactivating.name} deactivated`);
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function PermissionGroup({ group }: { group: (typeof PERMISSION_GROUPS)[number] }) {
  return (
    <>
      <tr className="bg-bg-layer">
        <td colSpan={ROLES.length + 1} className="px-5 py-2 text-caption-main font-semibold text-text-sub uppercase">
          {group.group}
        </td>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.label} className="border-t border-stroke-row">
          <td className="px-5 py-3 text-text-strong">{row.label}</td>
          {ROLES.map((role) => {
            const access = row.access[role];
            return (
              <td key={role} className="px-3 py-3 text-center">
                {access === "full" ? (
                  <Check aria-label="Full access" weight="bold" className="mx-auto size-4 text-secondary-base" />
                ) : access === "view" ? (
                  <span className="text-caption-xs text-text-sub">View</span>
                ) : (
                  <span aria-label="No access" className="text-text-soft">
                    —
                  </span>
                )}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

function InviteDialog({ team, onCancel, onInvite }: { team: TeamMember[]; onCancel: () => void; onInvite: (member: TeamMember) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("support");
  const [pending, run] = usePendingAction();
  const taken = team.some((member) => member.email.toLowerCase() === email.trim().toLowerCase());
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Invite team member"
      description="They get an email with a link to set a password and turn on 2-step sign-in. The link works for 72 hours."
      confirm="Send invite"
      busy={pending}
      disabled={!name.trim() || !isEmail(email) || taken}
      onConfirm={() =>
        run(() => onInvite({ id: `TM${Date.now()}`, name: name.trim(), email: email.trim(), role, status: "Invited", twoStep: false, lastActive: "Just now" }))
      }
    >
      <ConsoleInput label="Full name" value={name} onChange={(event) => setName(event.target.value)} />
      <ConsoleInput
        label="Work email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="name@ovashap.com"
        error={taken ? "This email is already on the team." : undefined}
      />
      <ConsoleSelect label="Role" value={role} options={roleOptions} onChange={setRole} hint={ROLE_DESCRIPTIONS[role]} />
    </ConsoleModal>
  );
}

function ChangeRoleDialog({ member, last, onCancel, onChanged }: { member: TeamMember; last: boolean; onCancel: () => void; onChanged: (role: Role) => void }) {
  const [role, setRole] = useState<Role>(member.role);
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Change role · ${member.name}`}
      description="The change applies the next time they load a page."
      confirm="Change role"
      busy={pending}
      disabled={role === member.role || (last && role !== "super")}
      onConfirm={() => run(() => onChanged(role))}
    >
      {last ? (
        <ConsoleAlert tone="error" title="This is the last Super Admin">
          Make someone else a Super Admin first. The team must always have at least one.
        </ConsoleAlert>
      ) : null}
      <ConsoleSelect label="New role" value={role} options={roleOptions} onChange={setRole} hint={ROLE_DESCRIPTIONS[role]} />
    </ConsoleModal>
  );
}

function DeactivateDialog({ member, last, onCancel, onDeactivated }: { member: TeamMember; last: boolean; onCancel: () => void; onDeactivated: () => void }) {
  const [reason, setReason] = useState<string>(DEACTIVATE_REASONS[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  if (last) {
    return (
      <ConsoleModal
        open
        onOpenChange={(open) => !open && onCancel()}
        title="You can’t deactivate the last Super Admin"
        description="Make someone else a Super Admin first. The team must always have at least one."
        confirm="Got it"
        onConfirm={onCancel}
        footer={
          <div className="flex justify-end">
            <ConsoleButton size="lg" onClick={onCancel}>
              Got it
            </ConsoleButton>
          </div>
        }
      />
    );
  }
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Deactivate ${member.name}?`}
      description="They are signed out at once and can’t sign in. Their chats go back to Unassigned. Everything they did stays in the audit log."
      confirm="Deactivate"
      tone="danger"
      busy={pending}
      onConfirm={() => run(onDeactivated)}
    >
      <ConsoleSelect label="Reason" value={reason} options={DEACTIVATE_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} />
    </ConsoleModal>
  );
}
