# Week 2 - Task 3: Signing Key Storage & Rotation

## 1. Objective

Design a zero-downtime cryptographic key rotation protocol for Placement.pk's Ed25519 OpenBadges 3.0 credentials without breaking verification of previously issued credentials.

## 2. Cryptographic Key Design

- Use Ed25519 public/private key pairs for digital signatures.
- Use the EdDSA signing algorithm.
- Assign every key pair a unique Key ID (`kid`).
- Publish public keys through `/.well-known/jwks.json`.
- Never publish or expose private signing keys.

Example public JWK:

```json
{
  "kty": "OKP",
  "crv": "Ed25519",
  "use": "sig",
  "alg": "EdDSA",
  "kid": "placement-2027",
  "x": "BASE64URL_ENCODED_PUBLIC_KEY"
}
```

The `x` value represents the actual public key and must be generated from the corresponding Ed25519 key pair.

## 3. Multi-Key JWKS Design

- Maintain multiple public keys in the JWKS registry using unique `kid` values.
- Include the active public key and historical public keys required to verify existing credentials.
- Before activating a new signing key, publish its public key in JWKS.
- Allow JWKS caches to refresh before switching the signing service.
- Sign new credentials using the new key and its corresponding `kid`.
- Retain previous public keys for historical credential verification.
- Stop using the old private key for new signatures after rotation.

Example scheduled rotation:

| Key ID | Purpose | Status |
|---|---|---|
| placement-2026 | Previous signing key | Historical verification |
| placement-2027 | Current signing key | Active |

## 4. Scheduled Annual Key Rotation

1. Generate a new Ed25519 key pair inside a secure KMS or HSM.
2. Assign the new key a unique `kid`.
3. Publish its public key in the JWKS registry.
4. Allow verifiers and caches to obtain the updated JWKS.
5. Switch the signing service to the new private key.
6. Verify that newly issued credentials use the new `kid`.
7. Retain the previous public key for verification of older credentials.
8. Disable the previous private key for signing operations.

Scheduled rotation should not invalidate previously issued credentials.

## 5. Emergency Key Compromise Procedure

If a signing key is suspected of compromise:

1. Immediately disable the affected private key and stop signing operations.
2. Preserve audit logs and investigate the suspected compromise window.
3. Identify credentials signed by the compromised `kid`.
4. Mark the compromised key as revoked in a trusted key-revocation registry.
5. Update the verification service to reject credentials signed with that compromised key.
6. Publish updated JWKS information and revocation status.
7. Generate a replacement Ed25519 key pair in the secure KMS or HSM.
8. Re-issue affected credentials using the replacement key.
9. Notify affected credential holders and issuers.
10. Monitor signing activity and verification failures after recovery.

A separate trusted revocation mechanism is required because ordinary JWKS publication does not itself provide a standard key-revocation status field.

Unlike scheduled rotation, a compromised public key must not remain trusted merely to preserve historical verification.

## 6. Secret Storage & Access Control

- Store private signing keys in a Hardware Security Module (HSM) or cloud Key Management Service (KMS).
- Never store private keys in GitHub, source code, Docker images, or plain-text files.
- Apply least-privilege IAM permissions to signing services.
- Restrict administrative key operations to authorized personnel.
- Require MFA for privileged key-management access.
- Encrypt key backups and restrict backup access.
- Maintain audit logs for key creation, access, signing, rotation, and revocation.
- Monitor unusual signing activity and unauthorized access attempts.

## 7. Verification & Monitoring

Test the following controls:

- New credentials verify using the active `kid`.
- Historical credentials verify using their retained public keys.
- Unknown `kid` values are rejected.
- Revoked keys cannot verify affected credentials.
- Re-issued credentials verify using the replacement key.
- JWKS remains available during scheduled rotation.
- Key-management operations are recorded in audit logs.

Target JWKS service availability: 99.9%.

## 8. Scheduled Rotation vs. Compromise Rotation

| Scheduled Rotation | Compromise Rotation |
|---|---|
| Planned annual replacement | Immediate emergency response |
| Old public key remains trusted | Compromised key is revoked |
| Historical credentials remain verifiable | Affected credentials are rejected |
| New credentials use the new key | Affected credentials are re-issued |
| No mass credential revocation required | Credential impact assessment required |

## 9. Conclusion

This key-management specification provides a secure approach to Ed25519 signing key storage, annual rotation, historical credential verification, and emergency compromise containment.

Multi-key JWKS publication supports zero-downtime scheduled rotation, while a separate revocation mechanism, forensic investigation, and credential re-issuance protect Placement.pk when a signing key is compromised.
