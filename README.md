POS-FACTURATECH-AUTHS - API MS
---
Description: MS for authentication, roles and permisions users.
---

Node version: v22.14.0
Npm version: 10.9.2

## Clone repository and configure
I suggest use NVM to managment versions of node
First you need to configure ssh access for bitbucket

1. git clone https://binary07@bitbucket.org/ftechco/pos-facturatech.git
2. git checkout develop (if defaul branch is not develop) Note: default branch for devs DEVELOP
3. git fetch origin develop && git pull origin develop
4. verify your node version is v22.14.0 width <<node --version>>
4. npm i or npm install (install dependencies)
5. Note: You need to create a new enviroment file *.env* and set the needed variables APP_ENV=local (IMPORTANT)
6. npm run test (run tests)
7. npx eslint . (check eslint constraints)
8. npm run dev (for working on local)

---

## Contribuite GIT FLOW 

To add a new fature follow next steps, from branch *develop* (be sure to principal branch is develop)
Note: <number> will be referenced to a ticket card of trello or jira.

1. git checkout -b feature/POSFTECH-<number>-BE example. POSFTECH-0001-BE - ticket associated by jira or trello
2. When finished. git checkout package-lock.json (don´t commit this file)
3. git add .
4. git commit -m "POSFTECH-<number>-BE - some new feature"
5. Do squash to have only one commit per pull request, git rebase -i HEAD~<number-of-commits-have-done>, use fixup or squash
6. git push origin feature/OTS-<number>-BE
7. Create new pull request

---

## Contact

Dan Cabrera Teotan
dcabrerateotan@gmail.com

---
## Licence
MIT
---
## Sonar (Optional)
Note: you need to have docker configurated

1. Downlod sonarque image - docker pull sonarqube
2. build a contaner - docker run -d --name sonar -p 9000:9000 -e "SONAR_JDBC_USERNAME=lhau" -e "SONAR_JDBC_PASSWORD=123" sonarqube
3. Open localhost:9000 to log in sonarqube
4. Update password
5. Create new project
6. Follow creation new project steps, finally you need to have a command like this
sonar-scanner \
  -Dsonar.projectKey=posBaseProject \
  -Dsonar.sources=src \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.languaje=js \
  -Dsonar.sourceEncoding=UTF-8 \
  -Dsonar.login=f5021e16588df87d0415526f43174c489fd56310
  
7. Note: use last sonar-scanner command with that configuration

# Constraints to integrate new feature
1. Include tests
2. Coverage >= 90%
3. Evindence of sonnar (attach screnshot in yours pull request's)
4. CURL of service
