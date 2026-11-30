pipeline {
    agent any
    environment {
        IMAGE_NAME = 'devsecops-webapp'
        CONTAINER_NAME = 'devsecops-webapp-container'
        HOST_PORT = '8082'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build Validation') {
            steps {
                script {
                    def requiredFiles = ['index.html', 'style.css', 'script.js']
                    for (file in requiredFiles) {
                        if (!fileExists(file)) {
                            error "${file} file not found!"
                        }
                    }
                    echo 'All required web application files exist. Validation successful.'
                }
            }
        }
        stage('Security Scan') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    script {
                        def scannerHome = tool 'SonarScanner'
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }
        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate(abortPipeline: true)
                }
            }
        }
        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${IMAGE_NAME}:latest ."
            }
        }
        stage('Deploy Application') {
            steps {
                sh "docker rm -f ${CONTAINER_NAME} || true"
                sh "docker run -d --name ${CONTAINER_NAME} -p ${HOST_PORT}:80 ${IMAGE_NAME}:latest"
            }
        }
    }
    post {
        success {
            echo "Pipeline succeeded. Open http://localhost:${HOST_PORT}"
        }
        failure {
            echo 'Pipeline failed. Open Console Output to see which stage failed.'
        }
    }
}
