# _plugins/highlight_mark.rb
# ==강조== 를 형광펜(<mark>강조</mark>)으로 바꿈. <mark> 를 직접 써도 됨 (색은 _sass/bluenlive/_contents.scss)
# 애매하면 바꾸지 않음. 그 경우에는 <mark> 를 사용
require 'kramdown'
require 'kramdown-parser-gfm'

# <mark> 를 직접 쓸 때도 안의 마크다운(**굵게**, `코드` 등)이 적용되게 함
Kramdown::Parser::Html::Constants::HTML_CONTENT_MODEL['mark'] = :span

module HighlightMark
  # - 한 줄 안에서 끝나고, == 안쪽에 붙은 공백이 없음
  # - 닫는 == 바로 뒤에 영문/숫자/= 가 없음 (한글 조사는 붙여 쓸 수 있음)
  # - 안에 있는 코드, 수식, HTML 태그, 링크 주소는 통째로 건너뜀 (그 안의 == 에서 끝나지 않음)
  PATTERN = /==(?![\s=])((?>`[^`\n]*`|\$\$[^\n]*?\$\$|\$[^$\n]*\$|<[^<>\n]+>|\]\([^)\n]*\)|\\.|[^\\\n])+?)(?<![\s=])==(?![A-Za-z0-9=])/

  # 여는 == 바로 앞에 오면 비교식(a==b, f(x)==y 등)으로 보는 글자
  NOT_BEFORE = /[A-Za-z0-9=)\]]\z/

  Kramdown::Parser::Kramdown.define_parser(:highlight_mark, PATTERN, '==')

  def initialize(source, options)
    super
    @span_parsers << :highlight_mark
  end

  def parse_highlight_mark
    if @src.pre_match.match?(NOT_BEFORE)
      add_text(@src.getch)
      return
    end

    line = @src.current_line_number
    text = @src[1]
    @src.pos += @src.matched_size

    el = Kramdown::Element.new(:html_element, 'mark', {}, category: :span, location: line)
    @tree.children << el

    env = save_env
    reset_env(src: Kramdown::Utils::StringScanner.new(text, line), text_type: :text)
    parse_spans(el)
    restore_env(env)
  end
end

Kramdown::Parser::GFM.prepend(HighlightMark)
