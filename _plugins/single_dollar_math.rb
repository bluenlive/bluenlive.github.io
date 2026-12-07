# _plugins/single_dollar_math.rb
# 본문 내 수식을 $수식$ 으로도 쓸 수 있게 함 ($$수식$$ 은 기존대로 동작)
# 애매하면 수식으로 보지 않음. 그 경우에는 $$수식$$ 을 사용
require 'kramdown'
require 'kramdown-parser-gfm'

module SingleDollarMath
  # - 한 줄 안에서 끝나고, $ 안쪽에 붙은 공백이 없으며, 백틱(인라인 코드)을 포함하지 않음
  # - 닫는 $ 바로 뒤에 영문/숫자/$ 가 없음
  PATTERN = /\$(?![\s$])((?:\\.|[^$\\\n`])+)(?<!\s)\$(?![A-Za-z0-9$])/

  # 수식 안에 있으면 일반 글로 보는 것: 한글(\text{} 안은 허용), HTML 태그, 링크
  NOT_MATH = %r{\p{Hangul}|</?[A-Za-z][^>]*>|\]\(}

  Kramdown::Parser::Kramdown.define_parser(:single_dollar_math, PATTERN, '\$')

  def initialize(source, options)
    super
    @span_parsers.insert(@span_parsers.index(:inline_math) + 1, :single_dollar_math)
  end

  def parse_single_dollar_math
    formula = @src[1]
    size = @src.matched_size

    # 여는 $ 바로 앞이 영문/숫자/$ 이거나 (US$, 10$ 등) 일반 글이 섞여 있으면 $ 를 글자로 처리
    if @src.pre_match.match?(/[A-Za-z0-9$]\z/) || formula.gsub(/\\text\{[^}]*\}/, '').match?(NOT_MATH)
      add_text(@src.getch)
      return
    end

    line = @src.current_line_number
    @src.pos += size
    @tree.children << Kramdown::Element.new(:math, formula, nil, category: :span, location: line)
  end
end

Kramdown::Parser::GFM.prepend(SingleDollarMath)
