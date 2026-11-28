"use client";

import { Buildings, Envelope, Globe, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { useMe } from "@/api/auth/auth";
import { useMyMerchant, useUpdateProfile } from "@/api/settings/settings";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/form-controls";
import { SectionCard } from "@/components/ui/section-card";
import { Toast } from "@/components/ui/toast";
import { COUNTRIES, SETTINGS_COPY } from "@/content/settings";
import { PageSkeleton } from "@/components/ui/skeleton";

const copy = SETTINGS_COPY.profile;
const LOCKED_HINT = "Set at signup. Contact Ovashap to change it.";

export function BusinessProfileForm() {
  const { data: me } = useMe();
  const { data: merchant, error } = useMyMerchant();
  if (error) return <p className="text-paragraph-sm text-error-base">{error.message}</p>;
  if (!me || !merchant) return <PageSkeleton title={false} />;
  return (
    <ProfileForm
      name={merchant.legalName ?? merchant.name}
      country={merchant.country ?? ""}
      email={me.email}
      person={{ firstName: me.firstName ?? "", lastName: me.lastName ?? "", phone: me.phone ?? "" }}
    />
  );
}

function ProfileForm({
  name,
  country,
  email,
  person,
}: {
  name: string;
  country: string;
  email: string;
  person: { firstName: string; lastName: string; phone: string };
}) {
  const [phone, setPhone] = useState(person.phone);
  const [toast, setToast] = useState(false);
  const update = useUpdateProfile();
  const changed = phone.trim() !== person.phone;

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!changed) return;
    update.mutate({ ...person, phone: phone.trim() }, { onSuccess: () => setToast(true) });
  };

  return (
    <SectionCard icon={Buildings} title={copy.title} description={copy.description} gap="lg">
      <form noValidate onSubmit={save} className="flex flex-col gap-5">
        <TextField size="lg" label="Business name" autoComplete="organization" hint={LOCKED_HINT} value={name} disabled />
        <SelectField size="lg" label="Country" leadingIcon={Globe} options={COUNTRIES} value={country} disabled />
        <div className="grid gap-5 @xl:grid-cols-2 @xl:gap-4">
          <TextField size="lg" label="Email" type="email" autoComplete="email" leadingIcon={Envelope} hint={LOCKED_HINT} value={email} disabled />
          <TextField
            size="lg"
            label="Phone"
            type="tel"
            autoComplete="tel"
            leadingIcon={Phone}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        {update.error ? <p className="text-paragraph-sm text-error-base">{update.error.message}</p> : null}
        <div className="flex justify-end gap-3">
          <Button type="button" hierarchy="muted" disabled={!changed} onClick={() => setPhone(person.phone)}>
            Discard
          </Button>
          <Button type="submit" disabled={!changed || update.isPending} loading={update.isPending}>
            Save changes
          </Button>
        </div>
      </form>
      <Toast open={toast} onOpenChange={setToast} title={copy.saved} />
    </SectionCard>
  );
}
