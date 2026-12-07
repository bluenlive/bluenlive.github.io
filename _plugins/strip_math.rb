# 글 목록의 요약과 공유용 설명(description)에서 수식을 정리하는 Liquid 필터
# - 문단 수식 \[...\] 은 제거
# - 인라인 수식 \(...\) 은 간단하면 글자로 바꾸고, 복잡하면 …로 표시
# - 코드(<pre>, <code>) 안은 건드리지 않음
module StripMath
  SYMBOLS = {
    'times' => '×', 'cdot' => '·', 'pi' => 'π', 'theta' => 'θ', 'phi' => 'φ', 'pm' => '±',
    'le' => '≤', 'ge' => '≥', 'lt' => '&lt;', 'gt' => '&gt;', 'ne' => '≠',
    'rightarrow' => '→', 'dots' => '…', 'cdots' => '…', 'quad' => ' '
  }.freeze

  PATTERN = %r{<(pre|code)\b.*?</\1>|\\\[.*?\\\]|\\\(.*?\\\)}m

  def strip_math(input)
    input.to_s.gsub(PATTERN) do |m|
      if m.start_with?('<')
        m
      elsif m.start_with?('\\[')
        "\n"
      else
        StripMath.to_text(m[2..-3])
      end
    end
  end

  def self.to_text(formula)
    text = formula.gsub(/\\([A-Za-z]+)/) { SYMBOLS[$1] || $& }.gsub(/\s+/, ' ').strip
    text.match?(/[\\{}]/) ? '…' : text
  end
end

Liquid::Template.register_filter(StripMath)
