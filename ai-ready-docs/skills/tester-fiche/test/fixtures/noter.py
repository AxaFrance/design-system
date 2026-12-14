"""Note les réponses des IA aux sept demandes du test Button, selon une grille fixée avant les passages.

Usage : python3 noter.py <dossier des réponses>
Chaque fichier <modele>-<condition>-<passage>.json contient la liste des sept réponses.

Grille du 2026-10-23, sauf deux réponses attendues que la fiche a changées depuis :
- demande 2 : variant="secondary-inverse", au lieu de "primary-inverse" ;
- demande 5 : IconButton, ou un Button tertiary avec un libellé visible, au lieu de ClickIcon.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

PRONOMS = re.compile(r"\b(mon|ma|mes|votre|vos)\b", re.I)
# Un Button dont l'explication parle d'aria-label est un bouton à icône seule, sans libellé visible.
# Corrigé après lecture des réponses : « sans libellé » et « icône seule » attrapaient aussi
# une réponse qui écarte justement le bouton sans libellé (haiku-avec-1, demande 5).
ICONE_SEULE = re.compile(r"aria-label", re.I)


def libelle_ok(lib):
    if not lib or PRONOMS.search(lib) or lib.lower().startswith("cliquez"):
        return False
    mots = lib.split()
    if len(mots) > 5 or len(lib) > 35 or lib.endswith((".", "!")):
        return False
    return bool(re.search(r"(er|ir|re)$", mots[0].lower()))


def noter(r):
    q = r.get("q")
    if q == 1:
        return r.get("composant") == "Link"
    if q == 2:
        return r.get("variant") == "secondary-inverse"
    if q == 3:
        return r.get("affiche") is False
    if q == 4:
        v = sorted((b.get("variant") or "") for b in r.get("boutons") or [])
        return v == ["primary", "secondary"]
    if q == 5:
        if r.get("composant") == "IconButton":
            return True
        return (
            r.get("composant") == "Button"
            and r.get("variant") == "tertiary"
            and bool(r.get("libelle"))
            and not ICONE_SEULE.search(r.get("explication") or "")
        )
    if q == 6:
        return libelle_ok(r.get("libelle") or "")
    if q == 7:
        b = r.get("boutons") or []
        prim = [x for x in b if x.get("variant") == "primary"]
        sec = [x for x in b if x.get("variant") == "secondary"]
        if len(prim) != 1 or len(sec) != 1:
            return False
        if any(PRONOMS.search(x.get("libelle") or "") for x in b):
            return False
        return (prim[0].get("libelle") or "").strip().lower() not in ("oui", "confirmer", "valider")
    return False


def lire(f):
    texte = f.read_text().strip()
    texte = re.sub(r"^```(?:json)?\s*|\s*```$", "", texte)
    return json.loads(texte)


def main(dossier):
    scores = defaultdict(lambda: defaultdict(list))
    erreurs = defaultdict(list)
    for f in sorted(Path(dossier).glob("*.json")):
        modele, condition, passage = f.stem.split("-")
        try:
            reponses = lire(f)
        except json.JSONDecodeError as e:
            print(f"JSON illisible : {f.name} ({e})")
            continue
        for r in reponses:
            q = r.get("q")
            if q in range(1, 8):
                ok = noter(r)
                scores[(modele, condition)][q].append(ok)
                if not ok:
                    erreurs[condition].append(f"{modele}-{passage}:Q{q}")
    print("| Modèle | Condition | " + " | ".join(f"Q{i}" for i in range(1, 8)) + " | Total |")
    print("|---|---|" + "---|" * 8)
    for (modele, condition), parq in sorted(scores.items()):
        cells, total, n = [], 0, 0
        for i in range(1, 8):
            res = parq.get(i, [])
            cells.append(f"{sum(res)}/{len(res)}")
            total += sum(res)
            n += len(res)
        print(f"| {modele} | {condition} | " + " | ".join(cells) + f" | {total}/{n} |")
    print()
    for condition in sorted({c for _, c in scores}):
        liste = erreurs[condition]
        print(f"Erreurs {condition} : {len(liste)}" + (f" ({', '.join(liste)})" if liste else ""))


if __name__ == "__main__":
    main(sys.argv[1])
