#!/bin/sh
set -eu

until /usr/bin/mc alias set local http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null 2>&1; do
  echo "Waiting for MinIO..."
  sleep 2
done

/usr/bin/mc mb --ignore-existing local/"$MINIO_BUCKET"
/usr/bin/mc anonymous set download local/"$MINIO_BUCKET"

if [ -f /seed/MT.png ]; then
  /usr/bin/mc cp /seed/MT.png local/"$MINIO_BUCKET"/minang-techno/MT_black.png
  echo "Seeded company logo into MinIO bucket"
fi
