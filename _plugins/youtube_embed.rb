# _plugins/youtube_embed.rb
# 유튜브 주소만 있는 줄을 영상으로 바꿈 ({% include video %}로 변환)
#
#   (빈 줄)
#   https://youtu.be/oKbo5XDQU7s?t=1320
#   *캡션*            ← 바로 다음 줄에 쓰면 이미지 캡션처럼 영상 아래에 표시 (생략 가능)
#   (빈 줄)
#
# - 줄 앞에 공백이 없고, 위아래가 빈 줄(또는 글의 처음과 끝)일 때만 바꿈
#   문장 속 주소, 목록 안의 주소, 코드 블록 안의 주소는 그대로 둠
# - 시작 시간(t=)만 남기고 공유 추적값(si=) 등 나머지는 버림
# - 캡션은 마크다운 그대로 처리되므로 굵은 글씨, 링크, 각주도 쓸 수 있음
module YoutubeEmbed
  URL = %r{\Ahttps?://(?:(?:www|m)\.)?(?:youtube\.com/(?:watch\?(?:\S*?&)?v=|shorts/|live/|embed/)|youtu\.be/)([\w-]{11})(\S*)\z}
  CAPTION = /\A\*(?!\*)(.*\S)\*\z/
  FENCE = /\A(```|~~~)/

  # t=1320, t=1320s, t=1h2m3s ⟶ 초
  def self.start(query)
    t = query[/[?&#]t=([\dhms]+)/, 1] or return nil
    return t.to_i if t.match?(/\A\d+s?\z/)

    h, m, s = t.match(/\A(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?\z/)&.captures
    sec = h.to_i * 3600 + m.to_i * 60 + s.to_i
    sec.positive? ? sec : nil
  end

  def self.blank?(line)
    line.nil? || line.strip.empty?
  end

  def self.convert(content)
    lines = content.split(/(?<=\n)/)
    fence = nil

    lines.each_with_index do |line, i|
      text = line.chomp.chomp("\r")

      if (mark = text[FENCE, 1])
        fence = fence.nil? ? mark : (fence == mark ? nil : fence)
        next
      end
      next if fence

      url = text.rstrip.match(URL) or next
      next unless i.zero? || blank?(lines[i - 1])

      caption = lines[i + 1]&.chomp&.chomp("\r")&.rstrip&.match(CAPTION)
      after = caption ? i + 2 : i + 1
      next unless after >= lines.size || blank?(lines[after])

      id = url[1]
      sec = start(url[2])
      id += "?start=#{sec}" if sec
      eol = line[/\r?\n\z/] || "\n"
      lines[i] = %({% include video id="#{id}" provider="youtube" %}#{eol})
      lines[i + 1] = "#{lines[i + 1].chomp.chomp("\r")}#{eol}{: .video-caption}#{eol}" if caption
    end

    lines.join
  end
end

[:documents, :pages].each do |owner|
  Jekyll::Hooks.register owner, :pre_render do |doc|
    next unless doc.extname == ".md"
    next unless doc.content.include?("youtu")

    doc.content = YoutubeEmbed.convert(doc.content)
  end
end
