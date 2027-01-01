"""Read the frozen evaluation inputs without unpacking or executing them."""
import argparse
from functools import cache
import hashlib
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
ARCHIVE = HERE / "evidence.zip"
SHA256 = {
    "baseline.csv": "2d27298ae461029adb4764802bbf9e972c07e88a0e7a16d07c156a60071fe747",
    "color.csv": "35d1ffb456dd9700139a19937898ed1a1ff0fe0b35ba3a2103a72e98b356e52c",
    "contention.csv": "6175de61e522c08de196183d9a52e8a99ca70baaa5ff2e72e1ccd3f8a94cea08",
    "decisions.csv": "7ce2d131b416e3d5634dbadf42c2b18af8639c934186ac44422548bab6e2e191",
    "dynamic.csv": "acfaf528cb355d7e6cfb593bd3ad09fbd11eb6b445eda3f8bebd59fffc6856a0",
    "failures.csv": "affc73b606075a84fc37d3e7967a1069c0d3c70e3a502dc3e0b584ce6ae4b976",
    "guide.txt": "8c34e5f2db30672a11ddc816cb4196c6ccfa0df6e359f37ba214bac974c93792",
    "handoffs.csv": "32c1db3e4f2f9c82e8601a1e8523dd080a2fedef56511fcea9cd9819db471c7e",
    "pilot.csv": "a8be6427ffb9233433de3cf37dda7d31bf190216940d093fe05bddbddcb7001b",
    "policy.csv": "974d602511ac49b286e3e98ad444a846eb81d8da0927da251d16f84dc543b969",
    "pre-policy.txt": "044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314",
    "pre-review.txt": "23e04b760ca1a7c83a8c9875dfd3191c87f54699ac19ad241a276bb6bec310ec",
    "review.csv": "90ea65b1ac2be7d2db3d8503b6a0a0242190ed705487d9dc60ca7710af570b64",
    "sample.py": "0cf0c9bcc26a0105d487159b4d9b94524384cee48fd7f94981032dba39dbf8bd",
    "task.txt": "2cf7d062d1ed6a872da9a1801a7b984380b42d373179c154264243c10a626d12",
}


def checked(name, data):
    if hashlib.sha256(data).hexdigest() != SHA256[name]:
        raise ValueError(f"Evidence checksum mismatch for {name}")
    return data


def load(archive=ARCHIVE):
    with ZipFile(archive) as bundle:
        if sorted(bundle.namelist()) != sorted(SHA256):
            raise ValueError("Missing, duplicate or unexpected evidence members")
        return {name: checked(name, bundle.read(name)) for name in SHA256}


@cache
def files():
    return load()


def snapshots():
    return {
        "base": files()["pre-policy.txt"],
        "new": files()["pre-review.txt"],
        "fixed": (HERE.parents[1] / "skills/orchestrate/SKILL.md").read_bytes(),
    }


def pack(directory, target):
    """Rebuild in stable order without file timestamps or workstation paths."""
    data = {name: checked(name, (directory / name).read_bytes()) for name in SHA256}
    with ZipFile(target, "x") as bundle:
        for name, content in data.items():
            info = ZipInfo(name)
            info.create_system = 3
            bundle.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="New extraction directory or source for --pack")
    parser.add_argument("--pack", type=Path, help="Rebuild a new ZIP from the verified inputs")
    args = parser.parse_args()
    if args.pack:
        pack(args.directory, args.pack)
    else:
        members = load()
        args.directory.mkdir()
        for name, content in members.items():
            (args.directory / name).write_bytes(content)
