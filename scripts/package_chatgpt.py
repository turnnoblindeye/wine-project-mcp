"""Build one portable plugin from an explicit file list. Never include a working tree."""
import argparse
import json
import subprocess
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
source = root / 'chatgpt' / 'wine-project'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--draft', action='store_true', help='Build offline for inspection only')
draft = parser.parse_args().draft
files = {}
for name in ('plugin.json', 'mcp.json', 'assets/icon.png'):
    path = source / name
    if path.is_symlink() or not path.resolve().is_relative_to(source.resolve()):
        raise SystemExit(f'Unsafe package path: {name}')
    files[name] = path.read_bytes()

plugin = json.loads(files['plugin.json'])
settings = plugin['extensions']['com.openai']
mcp = json.loads(files['mcp.json'])
if not draft:
    oauth = json.loads(subprocess.check_output(['node', 'scripts/check-hosted.mjs'], cwd=root))
    mcp['mcpServers']['wine-project']['extensions']['com.openai']['auth'].update(oauth)
    files['mcp.json'] = (json.dumps(mcp, indent=2) + '\n').encode()
    fields = ('developerName', 'websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL')
    missing = [key for key in fields if not settings['interface'].get(key)]
    if not plugin.get('author', {}).get('name'):
        missing.append('author.name')
    if not settings['review'].get('demo_recording_url'):
        missing.append('demo_recording_url')
    if missing:
        raise SystemExit('Missing submission fields: ' + ', '.join(missing))

target = root / 'dist' / ('wine-project-draft.zip' if draft else 'wine-project.zip')
target.parent.mkdir(exist_ok=True)
with ZipFile(target, 'w', compression=ZIP_DEFLATED) as archive:
    for name, contents in files.items():
        archive.writestr(name, contents)
with ZipFile(target) as archive:
    if archive.namelist() != list(files) or any(archive.read(k) != v for k, v in files.items()):
        raise SystemExit('Unexpected ZIP contents')
print('Offline draft only.' if draft else 'Inspect before uploading.', target)
