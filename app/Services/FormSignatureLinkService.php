<?php

namespace App\Services;

use App\Models\FormSignatureLink;
use App\Models\SchoolFormRecord;
use App\Models\User;
use DomainException;
use Illuminate\Support\Str;

class FormSignatureLinkService
{
    public function __construct(private readonly SchoolFormRecordService $records)
    {
    }

    /**
     * Create a signature link for someone outside the system. Only the hash of the token is stored,
     * so the plain link is returned once and the vice principal shares it himself; nothing is sent.
     *
     * @return array{link: FormSignatureLink, url: string}
     */
    public function create(User $user, SchoolFormRecord $record, string $signerName, ?string $signerRole, int $days = 7): array
    {
        if ($record->status->isFinal()) {
            throw new DomainException('لا يمكن إنشاء رابط توقيع لسجل اكتمل اعتماده.');
        }

        $token = Str::random(48);

        $link = FormSignatureLink::create([
            'school_form_record_id' => $record->id,
            'created_by' => $user->id,
            'token_hash' => $this->hash($token),
            'signer_name' => $signerName,
            'signer_role' => $signerRole,
            'expires_at' => now()->addDays($days),
        ]);

        $this->records->logHistory($record, $user, 'signature_link_created', null, null, "رابط توقيع خارجي للموقّع: {$signerName}");

        return ['link' => $link, 'url' => route('signature-links.show', ['token' => $token])];
    }

    public function revoke(User $user, FormSignatureLink $link): FormSignatureLink
    {
        if ($link->signed_at) {
            throw new DomainException('تم التوقيع على هذا الرابط ولا يمكن إلغاؤه.');
        }

        $link->forceFill(['revoked_at' => $link->revoked_at ?? now()])->save();

        $this->records->logHistory($link->record, $user, 'signature_link_revoked', null, null, "إلغاء رابط التوقيع للموقّع: {$link->signer_name}");

        return $link;
    }

    public function findByToken(string $token): ?FormSignatureLink
    {
        return FormSignatureLink::query()
            ->with('record.school:id,name')
            ->where('token_hash', $this->hash($token))
            ->first();
    }

    public function sign(FormSignatureLink $link, string $signatureData): FormSignatureLink
    {
        if (! $link->isUsable()) {
            throw new DomainException('رابط التوقيع غير صالح أو انتهت صلاحيته.');
        }

        $link->forceFill([
            'signature_data' => $signatureData,
            'signed_at' => now(),
        ])->save();

        $this->records->logHistory(
            $link->record,
            null,
            'signature_link_signed',
            null,
            null,
            "وقّع {$link->signer_name} عبر الرابط الخارجي."
        );

        return $link;
    }

    private function hash(string $token): string
    {
        return hash('sha256', $token);
    }
}
