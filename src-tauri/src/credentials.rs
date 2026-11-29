//! Secret storage boundary. Production credentials live in macOS Keychain;
//! `.env` is accepted only by debug builds for local development.

#[cfg(debug_assertions)]
use std::env;

const SERVICE: &str = "dev.elfekky.os";
const SECRET_NAMES: &[&str] = &["NOTION_API_KEY", "LOCAL_LLM_API_KEY"];

fn is_secret_name(name: &str) -> bool {
    SECRET_NAMES.contains(&name)
}

/// Get an allowlisted secret without ever returning it to the frontend.
pub fn get_secret(name: &str) -> Result<Option<String>, String> {
    if !is_secret_name(name) {
        return Err("This credential is not managed by the secure credential store.".to_owned());
    }

    #[cfg(debug_assertions)]
    if let Ok(value) = env::var(name) {
        let value = value.trim();
        if !value.is_empty() {
            return Ok(Some(value.to_owned()));
        }
    }

    #[cfg(target_os = "macos")]
    {
        let entry = keyring::Entry::new(SERVICE, name)
            .map_err(|_| "Could not access the macOS Keychain credential store.".to_owned())?;
        return match entry.get_password() {
            Ok(value) if !value.trim().is_empty() => Ok(Some(value.trim().to_owned())),
            Ok(_) | Err(keyring::Error::NoEntry) => Ok(None),
            Err(_) => Err("Could not read this credential from macOS Keychain.".to_owned()),
        };
    }

    #[cfg(not(target_os = "macos"))]
    {
        let _ = name;
        Ok(None)
    }
}

/// Import/sync debug `.env` secrets into Keychain. `.env` is left untouched as
/// a development fallback and rollback copy. Logs contain counts only.
#[cfg(all(debug_assertions, target_os = "macos"))]
pub fn import_debug_env() {
    let mut stored = 0;
    let mut missing = 0;
    let mut failed = 0;

    for name in SECRET_NAMES {
        let Ok(value) = env::var(name) else {
            missing += 1;
            continue;
        };
        let value = value.trim();
        if value.is_empty() {
            missing += 1;
            continue;
        }

        let result = keyring::Entry::new(SERVICE, name).and_then(|entry| entry.set_password(value));
        if result.is_ok() {
            stored += 1;
        } else {
            failed += 1;
            eprintln!("[elfekky-os] could not import {name} into Keychain; value not logged");
        }
    }

    eprintln!(
        "[elfekky-os] development credential sync: {stored} stored, {missing} absent, {failed} failed; values not logged"
    );
}
