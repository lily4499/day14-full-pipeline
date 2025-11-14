pipeline {
    agent any

    environment {
        DOCKERHUB_USER = 'laly9999'
        IMAGE_NAME = "${DOCKERHUB_USER}/devops-full-demo:${BUILD_NUMBER}"
        K8S_NAMESPACE = 'devops-demo'
        K8S_DEPLOYMENT = 'devops-full-demo'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Test') {
            steps {
                sh '''
                  echo "Running basic tests..."
                  node -v
                  npm install
                  # No tests yet, but you can add later:
                  echo "No tests defined yet"
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                  echo "Building Docker image: ${IMAGE_NAME}"
                  docker build -t ${IMAGE_NAME} .
                '''
            }
        }

        stage('Push to DockerHub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                      echo "Logging in to DockerHub..."
                      echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                      docker push ${IMAGE_NAME}
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                  echo "Ensuring namespace exists..."
                  kubectl create namespace ${K8S_NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -

                  echo "Applying Deployment + Service with correct image..."
                  sed "s|DOCKERHUB_USER/devops-full-demo:latest|${IMAGE_NAME}|g" k8s/deployment.yaml | kubectl apply -f -

                  echo "Applying ServiceMonitor and PrometheusRule (alerts)..."
                  kubectl apply -f k8s/servicemonitor.yaml
                  kubectl apply -f k8s/alerts.yaml

                  echo "Waiting for rollout..."
                  kubectl rollout status deployment/${K8S_DEPLOYMENT} -n ${K8S_NAMESPACE}
                  kubectl get pods -n ${K8S_NAMESPACE}
                '''
            }
        }
    }

    post {
        always {
            echo "Pipeline complete."
        }
    }
}

