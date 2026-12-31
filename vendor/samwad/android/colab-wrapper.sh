#!/bin/bash
set -e

if [ "$(uname)" != "Linux" ]; then
  exit 0
fi

echo "🔧 Applying Linux container fix for OpenJDK (suppressing cgroup warnings & sanitizing AGP jmod arguments)..."
export JDK_JAVA_OPTIONS="-Xlog:os+container=off -XX:-UseContainerSupport"

if [ -z "$JAVA_HOME" ]; then
  echo "⚠️ JAVA_HOME is not set; skipping wrappers."
  exit 0
fi

export PATH="$JAVA_HOME/bin:$PATH"

# 1. Install Java wrapper
if [ -f "$JAVA_HOME/bin/java" ] || [ -f "$JAVA_HOME/bin/java.real" ]; then
  if [ ! -f "$JAVA_HOME/bin/java.real" ]; then
    mv "$JAVA_HOME/bin/java" "$JAVA_HOME/bin/java.real"
  fi
  cat > "$JAVA_HOME/bin/java" << 'EOF'
#!/bin/bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ERR_FILE=$(mktemp)
trap 'rm -f "$ERR_FILE"' EXIT
"$DIR/java.real" -Xlog:os+container=off -XX:-UseContainerSupport "$@" 2> "$ERR_FILE"
EXIT_CODE=$?
grep -v -E "Cgroup|jupyter-children|Picked up" "$ERR_FILE" >&2 || true
exit $EXIT_CODE
EOF
  chmod +x "$JAVA_HOME/bin/java"
  echo "✅ Updated wrapper at $JAVA_HOME/bin/java"
fi

# 2. Install Javac wrapper
if [ -f "$JAVA_HOME/bin/javac" ] || [ -f "$JAVA_HOME/bin/javac.real" ]; then
  if [ ! -f "$JAVA_HOME/bin/javac.real" ]; then
    mv "$JAVA_HOME/bin/javac" "$JAVA_HOME/bin/javac.real"
  fi
  cat > "$JAVA_HOME/bin/javac" << 'EOF'
#!/bin/bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ERR_FILE=$(mktemp)
trap 'rm -f "$ERR_FILE"' EXIT
"$DIR/javac.real" -J-Xlog:os+container=off -J-XX:-UseContainerSupport "$@" 2> "$ERR_FILE"
EXIT_CODE=$?
grep -v -E "Cgroup|jupyter-children|Picked up" "$ERR_FILE" >&2 || true
exit $EXIT_CODE
EOF
  chmod +x "$JAVA_HOME/bin/javac"
  echo "✅ Updated wrapper at $JAVA_HOME/bin/javac"
fi

# 3. Install Jmod wrapper
if [ -f "$JAVA_HOME/bin/jmod" ] || [ -f "$JAVA_HOME/bin/jmod.real" ]; then
  if [ ! -f "$JAVA_HOME/bin/jmod.real" ]; then
    mv "$JAVA_HOME/bin/jmod" "$JAVA_HOME/bin/jmod.real"
  fi
  cat > "$JAVA_HOME/bin/jmod" << 'EOF'
#!/bin/bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
clean_args=()
while [ $# -gt 0 ]; do
  case "$1" in
    --module-version)
      clean_args+=("$1")
      shift
      if [ $# -gt 0 ]; then
        clean_val=$(echo "$1" | grep -oE '[0-9]+(\.[0-9]+)+' | tail -n 1)
        if [ -n "$clean_val" ]; then
          clean_args+=("$clean_val")
        else
          clean_args+=("21.0.13")
        fi
        shift
      fi
      ;;
    *)
      clean_args+=("$1")
      shift
      ;;
  esac
done

ERR_FILE=$(mktemp)
trap 'rm -f "$ERR_FILE"' EXIT
"$DIR/jmod.real" -J-XX:-UseContainerSupport -J-Xlog:os+container=off "${clean_args[@]}" 2> "$ERR_FILE"
EXIT_CODE=$?
grep -v -E "Cgroup|jupyter-children|Picked up" "$ERR_FILE" >&2 || true
exit $EXIT_CODE
EOF
  chmod +x "$JAVA_HOME/bin/jmod"
  echo "✅ Updated wrapper at $JAVA_HOME/bin/jmod"
fi

echo "--- Wrapper Verification ---"
echo "Testing $JAVA_HOME/bin/java -version:"
"$JAVA_HOME/bin/java" -version
echo "----------------------------"
