#!/bin/sh
# On systems with unprivileged user namespaces Chromium chooses its native sandbox.
# Ubuntu AppArmor may instead require a system-managed, root-owned SUID helper.
set -eu
here=$(CDPATH= cd -P -- "$(dirname -- "$0")" && pwd)
unset CHROME_DEVEL_SANDBOX
for helper in "$here/chrome-sandbox.official" /opt/google/chrome/chrome-sandbox /usr/lib/chromium/chrome-sandbox /usr/lib/chromium/chromium-sandbox /opt/microsoft/msedge/msedge-sandbox; do
    [ -x "$helper" ] && [ -u "$helper" ] || continue
    case "$(stat -Lc '%u:%a' -- "$helper")" in
        0:4755|0:4555)
            CHROME_DEVEL_SANDBOX=$helper
            export CHROME_DEVEL_SANDBOX
            break
            ;;
    esac
done
exec "$here/guanxiang-bin" "$@"
