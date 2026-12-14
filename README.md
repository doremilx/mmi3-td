Etape 1
  Quels processus tournent ? Qui gère la planification ?
    Il y a principalement deux processus à laisser tourner :
    
  - Le serveur web (npm run dev) reçoit les requêtes. Au démarrage, il charge start/scheduler.ts et y enregistre les planifications dans la base.
  - Le worker (node ace queue:work --queue=tmdb) surveille la file : quand une planification arrive à échéance, il met le job en file puis l’exécute.
  - Le worker est donc indispensable : si le serveur est lancé sans worker, les jobs en attente ne seront pas traités. Il n’y a pas besoin de lancer un troisième programme juste pour le planificateur.
    
  
  
  Pourquoi une file plutôt qu’une boucle lancée par le cron du système ?
    La file découpe le travail en jobs indépendants, que le worker peut suivre et retenter individuellement en cas d’échec. Par exemple, si la mise à jour d’un film échoue, elle peut être retentée sans recommencer toute la         mise à jour du catalogue. Les jobs sont stockés en base, et un worker les traite en arrière-plan, sans bloquer une requête HTTP.
    
  Avec une boucle lancée par un cron système, le traitement du catalogue serait un seul bloc : une erreur au milieu peut compliquer la reprise, et le comportement dépendrait aussi de la configuration du système. Ici, le           sujet impose @adonisjs/queue et sa planification plutôt qu’un cron externe.
    
  À retenir : les planifications sont définies au démarrage du serveur ; le worker prend en charge les jobs lorsqu’ils doivent être exécutés.




Etape 2    
 - tmdb_service.ts = méthode qui récupère le détail d’un film sur TMDB.

 - movie_sync_service.ts = service qui convertit les données TMDB, compare les anciennes et nouvelles valeurs, puis n’enregistre le film que si quelque chose a changé.
 - movie_seeder.ts = le seeder réutilise maintenant la même conversion au lieu de la recopier.




Etape 3
- sync_movie.ts charge un film par son identifiant local et appelle le service de l’étape 2. Il envoie les jobs dans tmdb, retente les erreurs ordinaires avec un délai exponentiel, et journalise une 404 sans la relancer. Si le film a été supprimé de la base, le job s’arrête normalement.
- sync_all_movies.ts récupère les identifiants du catalogue et met en file un job individuel par film.

  Pourquoi un job par film plutôt qu'un seul job qui boucle sur tout le catalogue ?
    - C'est une question de performance, cela ne sert à rien de boucler sur tout le catalogue si tous les films n'ont pas besoin de mise à jour, parfois c'est uniquement 1 ou 2 films qui ont besoin d'une mise à jour, donc faire des mises à jour des films qui n'ont pas besoin de mise à jour ne vas juste rajouter du ralentissement


Etape 4
- le scheduler fait appel au fichier jobs sync_all_movies 


Etape 5
- Ajout du fichier /commands/movies_sync.ts pour les commandes qui permettent notamment de mettre à jour un film avec son id, réponse personnalisé dans le terminal en fonction du statut de l'id
