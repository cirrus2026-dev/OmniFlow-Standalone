; OmniFlow Enterprise v2 - Inno Setup 6 Standalone Installer Script
#define MyAppName "OmniFlow Enterprise v2"
#define MyAppVersion "2.2.1"
#define MyAppPublisher "OmniFlow Enterprise"
#define MyAppExeName "OmniFlow-Launcher.bat"

[Setup]
AppId={{8D6B2A1E-5F4C-4B89-9E12-7A3B4C5D6E7F}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={localappdata}\OmniFlowEnterpriseV2
DefaultGroupName={#MyAppName}
PrivilegesRequired=lowest
OutputDir=..\build
OutputBaseFilename=OmniFlow-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
DisableProgramGroupPage=yes
UninstallDisplayIcon={app}\{#MyAppExeName}

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a &Desktop shortcut"; GroupDescription: "Additional shortcuts:"

[Dirs]
Name: "{app}\gateway\data"; Flags: uninsneveruninstall

[Files]
Source: "..\build\omniflow-portable\node.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\build\omniflow-portable\OmniFlow-Launcher.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\build\omniflow-portable\gateway\*"; DestDir: "{app}\gateway"; Excludes: "data\*,data,.env,test\*,test"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Launch {#MyAppName} now"; Flags: nowait postinstall skipifsilent shellexec
