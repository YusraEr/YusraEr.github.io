#!/bin/sh
# Menyiapkan alatnya sekali di render/.kedalaman (tidak ikut git), lalu menjalankan buat.py. Hanya di macOS, karena memakai Vision bawaannya.
set -e
cd "$(dirname "$0")/.."
A=.kedalaman; mkdir -p $A
if [ ! -f $A/siap ]; then
  python3 -m venv --system-site-packages $A/venv
  $A/venv/bin/pip install -q --disable-pip-version-check torch transformers pillow scipy
  touch $A/siap
fi
[ $A/lihat -nt kedalaman/lihat.swift ] || swiftc -O kedalaman/lihat.swift -o $A/lihat
exec $A/venv/bin/python kedalaman/buat.py "$@"
