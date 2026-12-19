ssh vp
### Установка Velanex Relay на Mac

1. Установить Homebrew (https://brew.sh) и инструменты Xcode

```bash
xcode-select --install
```

2. Скачать проект и установить зависимости

```bash
brew install mise
cd ~/Downloads
git clone https://github.com/maxkellerya/Velanex-RelaySSH.git
cd Velanex-RelaySSH
mise install
```

3. Собрать приложение

```bash
mise exec -- pnpm install --frozen-lockfile
mise exec -- pnpm run prebuild
mise exec -- pnpm build
```

4. Открыть папку с установщиком

```bash
open target/release/bundle/dmg
```

Открыть файл `.dmg` и перенести приложение в Applications

Сборку нашей версии пока не проверял
