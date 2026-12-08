/**
 * @file legal-texts.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Texts of the privacy policy (LGPD, Law 13.709/2018) and of the terms of use, in Portuguese.
 *
 * Each text is a list of sections with a title and paragraphs.
 */

import { COMMISSION_RATE } from './catalog.js';
import { LEGAL } from '../config/legal-config.js';

const COMMISSION_PERCENT = Math.round(COMMISSION_RATE * 100);

export const COPYRIGHT_NOTICE = '© ' + LEGAL.copyrightYear + ' ' + LEGAL.author + '. Todos os direitos reservados.';

export const PRIVACY_POLICY = {
  title: 'Política de privacidade',
  sections: [
    {
      title: 'Quem cuida dos seus dados',
      paragraphs: [
        'Este app é usado pela ' + LEGAL.brand + ' para controlar o estoque, as vendas e as peças deixadas com revendedoras. A controladora dos dados, nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018, LGPD), é ' + LEGAL.controller + '.',
        'Para qualquer assunto sobre os seus dados, inclusive como encarregado, o contato é ' + LEGAL.contactEmail + '.'
      ]
    },
    {
      title: 'Quais dados o app guarda',
      paragraphs: [
        'Conta de acesso: nome, e-mail e o identificador da conta Google de quem entra no app. O app não recebe nem guarda a sua senha, porque a entrada é feita pelo Google.',
        'Revendedoras: nome, cidade e WhatsApp cadastrados pela Bellezza, as peças da caixinha, as vendas marcadas no app, os valores informados como enviados e o resultado de cada acerto.',
        'Clientes: o nome da cliente, quando alguém decide anotar esse nome numa venda. Esse campo é opcional.',
        'Catálogo: quando a Bellezza ou uma revendedora compartilha o catálogo, quem tem o link vê as peças disponíveis (foto, nome, tipo, tamanho e preço), o primeiro nome da revendedora e o WhatsApp informado para receber as listas. O catálogo não mostra custos, fornecedores nem outros dados. A lista da cliente sai do WhatsApp dela, e o app não guarda nada sobre quem abre o catálogo.',
        'Fornecedores: o nome do fornecedor de cada compra.',
        'O app não usa publicidade, não usa ferramentas de rastreamento e não coleta a sua localização.'
      ]
    },
    {
      title: 'Para que os dados são usados',
      paragraphs: [
        'Os dados servem só para controlar o estoque, registrar as vendas, calcular as comissões e fazer os acertos com as revendedoras.',
        'As bases legais são a execução do acordo de revenda e de venda (art. 7º, V, da LGPD), o cumprimento de obrigações legais, como as fiscais (art. 7º, II), e o legítimo interesse da Bellezza em organizar o seu próprio negócio, no caso do nome opcional da cliente (art. 7º, IX).'
      ]
    },
    {
      title: 'Com quem os dados são compartilhados',
      paragraphs: [
        'Os dados ficam no Firebase, um serviço do Google. O banco de dados fica em São Paulo. A entrada com a conta Google é tratada pelo próprio Google, que pode usar servidores fora do Brasil, com as garantias previstas no art. 33 da LGPD.',
        'Os arquivos do app ficam no GitHub Pages, que registra dados técnicos de acesso, como o endereço IP, para manter o site no ar.',
        'Os dados não são vendidos e não são passados para outras empresas. A revendedora vê apenas a própria caixinha e nunca vê custos, fornecedores ou dados de outras revendedoras.'
      ]
    },
    {
      title: 'Dados no seu aparelho',
      paragraphs: [
        'Para funcionar sem internet, o app guarda uma cópia dos dados no navegador do aparelho. Essa cópia é apagada quando você toca em "Sair da conta" ou em "Apagar conta", na tela Perfil.'
      ]
    },
    {
      title: 'Por quanto tempo',
      paragraphs: [
        'Os dados ficam guardados enquanto durar a relação com a Bellezza e, depois, pelo tempo exigido por lei, como os prazos fiscais. Passado esse tempo, eles são apagados.'
      ]
    },
    {
      title: 'Seus direitos',
      paragraphs: [
        'Na tela Perfil do app, você mesma corrige o seu nome e os seus contatos e pode apagar a sua conta. Ao apagar a conta de revendedora, o acesso termina, e as peças, as vendas e os acertos continuam registrados pelo tempo exigido por lei.',
        'Você também pode pedir a qualquer momento, pelo e-mail ' + LEGAL.contactEmail + ': a confirmação de que os seus dados são tratados, o acesso a eles, a correção de dados errados, a anonimização, o bloqueio ou a eliminação do que for desnecessário, a portabilidade, a informação sobre com quem eles são compartilhados e a revogação do consentimento, quando ele for a base do tratamento (art. 18 da LGPD).',
        'Se achar que o seu pedido não foi atendido, você também pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD).'
      ]
    },
    {
      title: 'Segurança',
      paragraphs: [
        'O acesso exige uma conta Google autorizada pela Bellezza. As regras do banco de dados limitam o que cada conta pode ver e mudar, e toda a comunicação é feita com criptografia (HTTPS).'
      ]
    },
    {
      title: 'Mudanças nesta política',
      paragraphs: [
        'Esta política pode mudar. A versão em vigor fica sempre neste app. Última atualização: ' + LEGAL.updatedAt + '.'
      ]
    }
  ]
};

export const TERMS_OF_USE = {
  title: 'Termos de uso',
  sections: [
    {
      title: 'O que é o app',
      paragraphs: [
        'O app Bellezza é uma ferramenta da ' + LEGAL.brand + ' para controlar estoque, vendas e peças em consignação com revendedoras. O acesso é feito só por convite.'
      ]
    },
    {
      title: 'Sua conta',
      paragraphs: [
        'A entrada é feita com uma conta Google. Você cuida da sua conta e do aparelho em que usa o app.',
        'O link de convite é pessoal e vale para uma única conta. A Bellezza pode criar um link novo e encerrar o acesso de uma conta a qualquer momento.'
      ]
    },
    {
      title: 'Uso correto',
      paragraphs: [
        'Registre as vendas e os valores com verdade. Não é permitido tentar ver dados de outras pessoas, contornar as regras de acesso ou atrapalhar o funcionamento do app.'
      ]
    },
    {
      title: 'Revendedoras',
      paragraphs: [
        'O que a revendedora marca no app ajuda a acompanhar as vendas, mas o valor final é o do acerto, quando a Bellezza confere as peças da caixinha.',
        'A comissão é definida pela Bellezza e hoje é de ' + COMMISSION_PERCENT + '% do valor vendido. Os valores informados como enviados dependem da conferência da Bellezza.'
      ]
    },
    {
      title: 'Funcionamento',
      paragraphs: [
        'O app funciona sem internet e envia os dados quando a conexão volta. Ele pode ficar fora do ar por problemas técnicos ou dos serviços usados, e não há garantia de funcionamento sem interrupções.'
      ]
    },
    {
      title: 'Direitos sobre o sistema',
      paragraphs: [
        'O software Bellezza, incluindo o código-fonte, o design e os textos, é de autoria de ' + LEGAL.author + '. ' + COPYRIGHT_NOTICE,
        'Mesmo com o código visível no GitHub, não é dada nenhuma licença para copiar, modificar, distribuir ou usar o código ou o design, no todo ou em parte, sem autorização por escrito do autor.',
        'A marca e o logo Bellezza Semi Joias pertencem à ' + LEGAL.brand + '.'
      ]
    },
    {
      title: 'Privacidade',
      paragraphs: [
        'O tratamento dos dados pessoais segue a Política de privacidade, que faz parte destes termos.'
      ]
    },
    {
      title: 'Lei aplicável e contato',
      paragraphs: [
        'Estes termos seguem as leis do Brasil. Dúvidas podem ser enviadas para ' + LEGAL.contactEmail + '. Última atualização: ' + LEGAL.updatedAt + '.'
      ]
    }
  ]
};
