# Installation : skin DCI (ILIAS 11)

Skin système « dci », avec son style « DCI » (`dcistyle`) : gabarits, CSS, polices et `js/dom.js`.

## Prérequis
- ILIAS 11.x, PHP 8.3 ou 8.4.
- Recommandé : le plugin **DciSkin** (dépôt `ilias-dci-skin-plugin`). Il ajoute le menu de cours, la classe de page, le sélecteur de langue et l'image de connexion. Sans lui, le skin s'affiche quand même (CSS, logo, JS), mais sans ces éléments.

## Installation
Depuis la racine d'ILIAS (le dossier qui contient `public/`). **Le dossier doit s'appeler `dci`.**

```bash
git clone -b ilias11 https://gitlab.dci.local/dci-dips/plugin-ilias/ilias-dci-skin.git public/Customizing/skin/dci
```

Donner la propriété des fichiers à l'utilisateur du serveur web (par exemple `chown -R www-data: public/Customizing/skin/dci`).

## Activation
1. Dans **Administration > Style et mise en page > Styles Système**, vérifier que « dci / DCI » apparaît et l'activer.
2. Pour en faire le skin par défaut : le choisir comme style par défaut dans le même écran. Autre possibilité, dans `public/data/<client>/client.ini.php` :
   ```ini
   [layout]
   skin = "dci"
   style = "dcistyle"
   ```
3. Les utilisateurs peuvent aussi choisir « dci / DCI » dans leurs paramètres personnels, si l'administration l'autorise.

## Mise à jour

```bash
git -C public/Customizing/skin/dci pull
```

Vider ensuite le cache du navigateur : les CSS et JS sont servis tels quels.

## Désinstallation
Remettre le skin par défaut sur `default / delos`, puis supprimer `public/Customizing/skin/dci`. Les utilisateurs qui avaient choisi « dci » reviennent automatiquement au skin par défaut.

## Remarques
- Les gabarits surchargés suivent ILIAS 11.5. À chaque montée de version d'ILIAS, comparer les gabarits de `components/ILIAS/**` avec ceux du noyau.
- `dcistyle/dcistyle.css` est volontairement vide : tout le style est dans `css/*.css`, chargé par `components/ILIAS/UI/Layout/tpl.standardpage.html`.
