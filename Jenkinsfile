// Declarative CI/CD pipeline: checkout -> test -> build -> push -> deploy
pipeline {
    agent any

    environment {
        DOCKERHUB_REPO = 'DOCKERHUB_USERNAME/devops-react-app'   // <-- your Docker Hub repo
        IMAGE_TAG      = "${env.BUILD_NUMBER}"
        CONTAINER_NAME = 'devops-react-app'
        APP_PORT       = '3000'                                   // host port of the live app
    }

    // SCM polling every ~2 minutes. If Jenkins is publicly reachable, a GitHub
    // webhook (http://<jenkins>/github-webhook/) can trigger it instantly instead.
    triggers {
        pollSCM('H/2 * * * *')
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'git log -1 --pretty="Commit %h by %an: %s"'
            }
        }

        stage('Install & Test') {
            // Tests run inside a throw-away Node container (Docker Pipeline plugin)
            agent {
                docker {
                    image 'node:22-alpine'
                    reuseNode true
                }
            }
            steps {
                sh 'npm ci --cache .npm-cache --no-audit --no-fund'
                // Quality gate: a failing test OR coverage below the thresholds in
                // vite.config.js returns a non-zero exit code and fails the build here,
                // so nothing broken is ever built, pushed or deployed.
                sh 'npm run test:ci'
            }
            post {
                always {
                    junit allowEmptyResults: false, testResults: 'reports/junit.xml'
                    publishHTML(target: [
                        reportName: 'Coverage Report',
                        reportDir: 'reports/coverage',
                        reportFiles: 'index.html',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
            }
        }

        stage('Build Image') {
            steps {
                sh """
                    docker build \
                      --build-arg APP_VERSION=${IMAGE_TAG} \
                      -t ${DOCKERHUB_REPO}:${IMAGE_TAG} \
                      -t ${DOCKERHUB_REPO}:latest .
                """
            }
        }

        stage('Push to Docker Hub') {
            steps {
                // 'dockerhub-creds' = Username/Password credential (password = Docker Hub access token)
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_TOKEN')]) {
                    sh 'echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin'
                    sh "docker push ${DOCKERHUB_REPO}:${IMAGE_TAG}"
                    sh "docker push ${DOCKERHUB_REPO}:latest"
                }
            }
        }

        stage('Deploy') {
            steps {
                sh """
                    docker rm -f ${CONTAINER_NAME} || true
                    docker run -d --name ${CONTAINER_NAME} \
                      --restart unless-stopped \
                      -p ${APP_PORT}:80 \
                      ${DOCKERHUB_REPO}:${IMAGE_TAG}
                """
                // Smoke test: the live container must answer with the app page
                sh """
                    for i in 1 2 3 4 5 6 7 8 9 10; do
                      if curl -fsS http://localhost:${APP_PORT} | grep -q 'DevOps Task Board'; then
                        echo 'Smoke test passed: app is live on port ${APP_PORT}'; exit 0
                      fi
                      sleep 2
                    done
                    echo 'Smoke test FAILED'; exit 1
                """
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'
        }
        success {
            echo "Deployed ${DOCKERHUB_REPO}:${IMAGE_TAG} -> http://localhost:${APP_PORT}"
        }
        failure {
            echo 'Pipeline failed - check the failed stage above. Failing tests stop the run before build, push and deploy.'
        }
    }
}
