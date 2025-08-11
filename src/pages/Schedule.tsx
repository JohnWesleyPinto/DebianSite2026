
import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Speaker, Users } from "lucide-react";

const Schedule = () => {
  const schedule = [
    {
      day: "15 de agosto - Sexta-feira",
      note: "Workshops em Laboratório",
      events: [
        {
          time: "14:00 - 17:00",
          title: "Installfest",
          type: "Workshop",
          description: "O Workshop InstallFest do Debian Linux é um evento prático voltado para iniciantes e entusiastas que desejam instalar e conhecer o Debian, uma das distribuições Linux mais estáveis e influentes. Veremos um pouco da história e filosofia do Debian. Como criar um pendrive bootável. Diferentes formas de instalação: direta, via VirtualBox ou pelo WSL. Comandos básicos para começar a usar o Debian.",
          speakers: [
            {
              name: "Augusto Miguel",
              image: "images/avatars/speakers/augustomiguel.png",
              linkedin: "https://www.linkedin.com/in/augusto-miguel"
            },
            {
              name: "Joás Gomes",
              image: "images/avatars/speakers/joasgomes.jpeg",
              linkedin: "https://www.linkedin.com/in/augusto-miguel"
            }
          ]
        },
        {
          time: "18:00 - 21:00",
          title: "Explorando AppSec com Debian",
          type: "Workshop",
          description: "O Debian é uma distribuição Linux estável e segura, ideal para um ambiente com ferramentas de AppSec e Pentest Web. Ele suporta OWASP ZAP, sqlmap, Nikto e Burp Suite e outros, facilitando a rotina de profissionais de segurança. Além disso, permite o uso de laboratórios como crAPI, Juice Shop e WebGoat para prática de exploração de vulnerabilidades em cenários simulados, promovendo aprendizado prático e eficaz.",
          speakers: [
            {
              name: "Marcos Túlio",
              image: "images/avatars/marcotulio.jpeg", 
              linkedin: "https://www.linkedin.com/in/marcos-tulio-gomes-830aa269"
            }
          ]
        }
      ]
    },
    {
      day: "16 de agosto - Sábado",
      note: "Palestras, Lighting Talks, Games, Mesa Redonda e Desafios",
      events: [
        {
          time: "08:00",
          title: "Credenciamento",
          type: "Abertura",
          description: "Abertura dos portões para entrada do público",
          speakers: [ {image: "../images/logos/debian-pb.jpeg"} ] 
        },
        {
          time: "08:20",
          title: "Boas-Vindas",
          type: "Abertura",
          description: "Boas-vindas ao público com avisos, homenagens e agradecimentos",
          speakers: [ {image: "../images/logos/debian-pb.jpeg"} ] 
        },
        {
          time: "08:50",
          title: "Introdução ao projeto Debian",
          type: "Palestra",
          description: "Debian é uma das distribuição GNU/Linux mais antigas mantida por uma comunidade global. Nesta apresentação, exploraremos sua história, valores fundamentais, formas de contribuição e, principalmente, onde e como buscar ajuda de forma efetiva.",
          speakers: [
            {
              name: "Luis Leal",
              image: "images/avatars/speakers/luisleal.png",
              linkedin: "https://www.linkedin.com/in/luis-leal-3d"
            }
          ]
        },
        {
          time: "09:35",
          title: "Debian para Cientistas",
          type: "Palestra",
          description: "O software livre tem uma profunda conexão com o conhecimento científico, por isso o DebianScience tem inúmeros pacotes de utilidades para contribuir na solução com variados níveis de complexidades. Pacotes científicos como cohonCalg, DMTCP, gdal-bin são bem interessantes e a própria lista do manual do GNU tem suas importâncias na comunidade.",
          speakers: [
            {
              name: "João Pedro",
              image: "images/avatars/speakers/joaopedro.jpeg",
              linkedin: "https://www.linkedin.com/in/joaoopedrr"
            }
          ]
        },
        {
          time: "10:15",
          title: "Como extrair o máximo do seu RPi4 rodando Debian",
          type: "Palestra",
          description: "⁠Instalação do Debian no Raspberry Pi, dicas e receitas para melhorar a segurança e a estabilidade, demostração de alguns serviços e ferramentas livres que podem ser hospedadas em Raspeberry Pi + Debian.",
          speakers: [
            {
              name: "Hermógenes Oliveira",
              image: "images/avatars/speakers/hermogenesoliveira.jpg"
            }
          ]
        },
        {
          time: "10:55",
          title: "Debian + Zabbix: Um sistema de monitoramento Open Source",
          type: "Palestra",
          description: "Zabbix é uma das plataformas de monitoramento de código aberto mais utilizadas no mundo, capaz de supervisionar a disponibilidade e o desempenho de servidores, redes, aplicações e muito mais. Nesta apresentação, exploraremos sua história, principais recursos, arquitetura, formas de implantação e, principalmente, como começar a utilizá-lo e implementar em sua infraestrutura.",
          speakers: [
            {
              name: "Marcílio Ramos",
              image: "images/avatars/speakers/marcilioramos.jpeg",
              linkedin: "https://www.linkedin.com/in/marcilioramos/"
            }
          ]
        },
        {
          time: "11:35",
          title: "Debian Game Round 1",
          type: "Game",
          description: "Faremos um game no Kahoot com base nos conceitos apresentados",
          speakers: [
            {
              image: "../images/logos/debian-pb.jpeg"
            }
          ]
        },
        {
          time: "11:50 - 13:15",
          title: "Almoço",
          type: "Lunchtime",
          description: "Lunchtime",
          speakers: []
        },
        {
          time: "13:25",
          title: "Juventude e Debian",
          type: "Lighting Talk",
          description: "Crie sua primeira oportunidade na tecnologia com Debian, explorando recursos, segurança, estabilidade e serviços livres que ampliam suas chances profissionais.",
          speakers: [
            {
              name: "Guilherme Cardoso",
              image: "images/avatars/speakers/guilhermecardoso.jpeg",
              linkedin: "https://www.linkedin.com/in/tubatechguilherme/"
            },
            {
              name: "Hugo Fernandes",
              image: "images/avatars/speakers/hugofernandes.jpeg",
              linkedin: "https://www.linkedin.com/in/tubatechhugo"
            }
          ]
        },
        {
          time: "13:45",
          title: "Fundamentos por trás dos containers com Debian Linux",
          type: "Palestra",
          description: "Nesta palestra iremos explorar algumas tecnologias no kernel do Linux que possibilitam a criação de containers. Basicamente, iremos criar um container do zero, usando os mesmos recursos do Docker, mas sem executar o comando 'docker run' ;)",
          speakers: [
            {
              name: "Pedro Filho",
              image: "images/avatars/speakers/pedrofilho.png",
              linkedin: "https://www.linkedin.com/in/pedro-batista-de-carvalho-filho-92b95768/"
            }
          ]
        },
        {
          time: "14:25",
          title: "AWS + Debian: Checklist Hardening",
          type: "Palestra",
          description: "Checklist prático de hardening para instâncias Debian na AWS, focado na segurança, mitigação de riscos e ambientes resilientes.",
          speakers: [
            {
              name: "Maykon Maia",
              image: "images/avatars/maykonmaia.png", 
              linkedin: "https://www.linkedin.com/in/maykon-maia/"
            },
            {
              name: "Marcelino Camilo",
              image: "images/avatars/marcelinocamilo.png",
              linkedin: "https://www.linkedin.com/in/marcelino-camilo/"
            }
          ]
        },
        {
          time: "15:05",
          title: "Protegendo ambientes Debian com Ansible e Wazuh",
          type: "Palestra",
          description: "Em breve mais detalhes.",
          speakers: [
            {
              name: "Rodrigo Lira",
              image: "images/avatars/speakers/rodrigolira.png"
            }
          ]
        },
        {
          time: "15:45",
          title: "Debian Game Round 2",
          type: "Game",
          description: "Faremos um game no Kahoot com base nos conceitos apresentados",
          speakers: [
            {
              image: "../images/logos/debian-pb.jpeg"
            }
          ]
        },
        {
          time: "16:05",
          title: "Desafios",
          type: "Game",
          description: "A nossa jornada não acaba aqui. Anunciaremos novas chamadas dos desafios e aspectos importantes para construir a nossa comunidade!!!",
          speakers: [
            {
              image: "../images/logos/debian-pb.jpeg"
            }
          ]
        },
        {
          time: "16:05",
          title: "Mesa Redonda",
          type: "Mesa Redonda",
          description: "O tema e a proposta serão revelados em breve!",
          speakers: [
            {
              image: "../images/logos/debian-pb.jpeg"
            }
          ]
        },
        {
          time: "17:00",
          title: "Encerramento",
          type: "Encerramento",
          speakers: [
            {
              image: "../images/logos/debian-pb.jpeg"
            }
          ]
        }
      ]
    }
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Palestra": return "bg-primary";
      case "Workshop": return "bg-secondary";
      case "Abertura": return "bg-green-600";
      case "Game": return "bg-orange-500"; 
      case "Lunchtime": return "bg-primary/80";
      case "Lighting Talk": return "bg-gray-600";
      case "Mesa Redonda": return "bg-indigo-500"; 
      case "Encerramento": return "bg-gray-600";
      default: return "bg-muted";
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Agenda do Evento</h1>
            <p className="text-xl text-muted-foreground">
              Programação completa do Debian Day João Pessoa 2025
            </p>
          </div>

          <div className="space-y-8">
              {schedule.map((day, dayIndex) => (
                  <Card key={dayIndex} className="p-6">
                      <div className="mb-6">
                          <h2 className="text-2xl font-bold mb-2">{day.day}</h2>
                          <p className="text-muted-foreground italic">{day.note}</p>
                      </div>
                      <div className="space-y-4">
                          {day.events.map((event, eventIndex) => (
                              <div key={eventIndex} className="flex gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors">
                                  <div className="flex-shrink-0 w-24 text-sm font-medium text-muted-foreground">
                                      {event.time}
                                  </div>
                                  <div className="flex-grow flex justify-between items-start">
                                      {/* Lado esquerdo: Título, tipo de evento e resumo */}
                                      <div className="flex-grow">
                                          <div className="flex items-center gap-3 mb-2">
                                              <h3 className="font-semibold">{event.title}</h3>
                                              <Badge className={`text-white ${getTypeColor(event.type)}`}>
                                                  {event.type}
                                              </Badge>
                                          </div>
                                          {event.description ? (
                                              <p className="text-sm text-muted-foreground mt-2">
                                                  <b>Resumo:</b> {event.description}
                                              </p>
                                          ) : null}
                                      </div>

                                      {/* Lado direito: Bloco para múltiplos speakers */}
                                      <div className="flex-shrink-0 flex items-center gap-6">
                                          {event.speakers.map((speaker, speakerIndex) => (
                                              <div key={speakerIndex} className="flex flex-col items-center gap-2 text-center" style={{ minWidth: '150px' }}>
                                                  <Avatar className="w-20 h-20">
                                                      <AvatarImage src={speaker.image} alt={`Avatar de ${speaker.name}`} />
                                                      <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
                                                          {speaker.initials}
                                                      </AvatarFallback>
                                                  </Avatar>
                                                  <p className="text-sm font-semibold">{speaker.name}</p>
                                                  {speaker.linkedin ? (
                                                      <a
                                                          href={speaker.linkedin}
                                                          target="_blank"
                                                          rel="noopener noreferrer"
                                                          className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
                                                      >
                                                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                                          </svg>
                                                          Ver LinkedIn
                                                      </a>
                                                  ) : null}
                                              </div>
                                          ))}
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </Card>
              ))}
          </div>

          <Card className="p-6 mt-8 bg-gradient-to-r from-primary/10 to-secondary/10">
            <div className="text-center">
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Installfest</h3>
              <p className="text-muted-foreground">
                Na sexta-feira, teremos um Installfest completo utilizando VMs nas máquinas 
                dos laboratórios bem equipados da UNIESP. Uma oportunidade prática 
                de conhecer e instalar o Debian.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Schedule;